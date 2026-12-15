---
title: "Resolving a conflict with a peer manager over a shared system"
description: "Two managers dispute who owns or may change a shared system: shared facts, interests, a written agreement, escalation rules and shielding engineers."
type: guide
tags:
  - management
  - leadership
created: 2026-12-03
modified: 2026-12-03
draft: false
---

The message arrives in the team channel on a Tuesday afternoon, written by an engineer who has clearly rewritten it twice: "Quick question, should I wait for Noor's go-ahead on this retention change, or is Tomas's enough? Both of them told me different things." Nobody has asked the engineer to be a diplomat, and now they are one.

That message is the visible tip of a disagreement between two managers, usually one that has been running for weeks. The system itself is rarely the point. Somebody was paged, somebody was blamed, somebody was blindsided, and the argument about who owns the thing is where those feelings found a respectable place to live. [[managing-conflict]] covers disputes in general and [[delegation-and-ownership]] covers how to split rights inside one team. This note covers the narrower and nastier case: two peers, no shared line manager closer than their director, one system both teams depend on, and engineers standing in the middle.

> [!info] Scope and what is not verified
> This is a practice guide, not research. The case below is invented and composed from patterns, nothing in it was measured, and it shows one way a reasonable pair of managers could handle the problem. I did not re-check the books cited at the end while writing, so verify anything you rely on against the originals. The response time of three working days is a team choice taken from [[team-charter]], not a standard. Where the guide touches conduct or roles it is not a substitute for your HR function.

## Ownership by declaration, ownership by practice

Every shared system has two owners. One is the owner on paper: the name in the service catalogue, the team in the charter, the person the director would name if asked. The other is the owner in practice: whoever merges to it, applies changes, answers the page and gets the angry message when it breaks. In a healthy estate they are the same team. In a disputed one they differ, and each manager is sincerely describing a different thing.

That is why a quarrel over "who owns it" so often goes nowhere. One manager argues from the declaration ("we built it, it is ours") and the other from practice ("we run half of it and nobody else would touch it"). Both are right about their own evidence. The way out is to stop arguing about the word "owns" and start asking narrower questions. Who may approve a change? Who is paged? Who pays? Who is accountable to the auditor? Those questions have answers, and the answers can be different for different parts of the system.

Two traps follow from this. The first is the pocket veto: whoever holds merge rights or production access can change things at will, or can quietly stall everything by not acting, and calls that ownership. The second is the opposite, ownership that nobody can exercise because every change needs two signatures and each manager waits for the other. [[team-reorg-runbook]] makes the point that "who owns X" belongs in CODEOWNERS and the service catalogue, not in a slide; this note adds that the files only help once both managers agree they are accurate.

## The case: one event bus, two teams and a retention change

An invented example, for illustration only. A platform team built an internal event bus, a managed message broker with a schema registry in front, and for two years it was the only team that touched it. Then a data products team started publishing to it heavily, and over the following year it added its own schema tooling and began adjusting topic settings directly because the platform team's queue for such requests was slow. By the time this story starts, both teams change the bus, only the platform team is on the rota for it, and the catalogue still lists the platform team as sole owner.

Noor manages the platform team and Tomas manages the data products team. They have a cordial history and the same director, Elif. A data engineer shortened retention on a busy topic to cut storage cost, a downstream consumer fell behind, and the platform on-call engineer spent a night restoring replay capacity for a change nobody on the rota had seen. Noor wrote to Tomas that all production changes to the bus must now go through her team. Tomas replied, civilly and with some heat, that his team had been running the schemas for a year and would not ask permission to change its own topics. Both messages were copied to their engineers.

### Decision point 1: whether to meet before anything else is written

The first impulse on both sides was to write a longer message. Noor drafted a careful one, then did not send it, because a written exchange between two annoyed people tends to harden into a record of positions. She asked Tomas for thirty minutes with no agenda beyond a shared goal: neither of them wanted engineers doing night restores for changes nobody reviewed.

The trade-off is that a call leaves no trail and can feel like retreat. Noor noted the main points in a short message afterwards, which gave her the record without making the record the conversation. The pattern in _Crucial Conversations_ is to open with the shared purpose and to separate what happened from the story each side tells about it. That was the whole call. They agreed on one thing: build one set of facts together before either took a position to Elif.

### Decision point 2: the fact base, built jointly and with its purpose stated

They built a short ledger both could read. It listed who is named in CODEOWNERS and the catalogue, who merged and applied changes in the last twelve months, which incidents touched the bus and what caused each, who sat on the rota, who paid the storage and compute bill and who held production access. The merge counts came from a small script, [shown below](#artefact-the-change-ledger), run over the bus repository with a file mapping engineers to teams.

The ledger produced three findings neither manager liked. Most recent changes to topic configuration came from the data team. Most pages came from the platform team's rota. And two of the three incidents in the year had a change from one team landing on top of an in-flight change from the other, not a bad change in isolation. That last point mattered: it reframed the problem from "who is careless" to "nobody can see what the other team is about to do".

Two details of how it was done are worth keeping. Engineers on both teams were to be told why each piece of data was requested and what it would be used for, before it was pulled (on the data side that note came late; see below); the engineers' commit history is theirs and they were told the ledger counts changes to the system, not individuals. Before running the script Noor and Tomas also checked with HR (and the DPO, where the rules require it), because per-engineer commit data is staff monitoring, and they kept only team-level totals, discarding the per-person intermediate output. And the ledger was built from sources both could audit. Noor's first instinct was to pull the incident list herself, which would have been accurate and untrusted. [[sunsetting-a-platform-you-built]] describes what happens when people guess why their data is wanted, and the guess is rarely kind.

### Decision point 3: a decision-rights problem or a personal one

Before moving to interests, Noor asked herself a test question: if Tomas and she swapped teams tomorrow, would the disagreement go away? She decided it would not. Each of them would take the other's position within a week, because the positions come from the seat, not the person. That told her this was a structural dispute about rights, which a written agreement can settle, and not a personality clash for a mediator or HR.

It is worth running this test honestly, because the other answer changes the route. If the answer is "yes, it would go away, because it is about Tomas specifically", an agreement will not hold, and the matter belongs with the director and, where it concerns conduct, with HR, kept separate from the technical document.

> [!warning] Not legal or HR advice
> If the dispute involves allegations about someone's behaviour, bias, bullying or their employment, stop treating it as an ownership problem. Take it to HR and your own manager before writing anything down, and keep it out of the technical agreement. Analysing engineers' commit histories is monitoring of staff: check with HR, the DPO or the works council where monitoring rules apply before you pull it. Rules differ by country and contract.

### Decision point 4: positions and interests, written side by side

Noor and Tomas each wrote a list of what they wanted, then a second list of why. The first list was short and incompatible. The second was long and mostly compatible.

|              | Noor (platform)                                                                                                                | Tomas (data products)                                                                                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Position     | All changes go through my team                                                                                                 | My team changes its own topics without permission                                                                                                                           |
| Interests    | Predictable pages; no night restores for unseen changes; audit evidence of who changed what; a stable base for other consumers | Delivery dates not held by a queue; autonomy over schemas his team understands best; not being treated as a suspect after one incident; cost savings his director asked for |
| Would accept | Review, not approval, for routine work; fast turnaround                                                                        | Review on risky changes if the wait is short and bounded                                                                                                                    |

Fisher and Ury's argument in _Getting to Yes_ is that positions clash while interests often fit, and this table is a small proof. Nothing Noor needed required her to be the gate for a schema change. Nothing Tomas needed required changes to be invisible. The remaining conflict was about response time and about the few changes with a big blast radius.

### Decision point 5: who decides, named before anyone needs it

They had to name an arbiter in the agreement for the cases they could not settle themselves, and naming one before a fight is easier than during it.

- **The director both report to.** Fast and the default, though the director may already lean one way and both teams know it.
- **A principal engineer with no stake.** Good for technical design disputes and seen as fair, but may be read as a third party taking sides on a people question.
- **A panel of leads from other teams.** Wide buy-in, slow, and inclined to split along team lines.
- **A tie-break rule instead of a person**, such as "the team that carries the pager decides routine changes". Cheap and predictable but silent on design.

They chose Elif for disputes about rights and priorities and a named principal for disputes about technical design, with the tie-break rule as the default for routine changes. The trade-off is that two arbiters can themselves disagree over which kind of dispute it is, so the agreement says that Elif decides which door a question goes through.

### Decision point 6: one change owner or split rights

The cleaner-looking option was to split rights by area: Tomas's team owns schemas, Noor's owns brokers and capacity. It would have been tidy and it would have recreated the incident, because retention is both: a schema-adjacent setting with broker capacity consequences. Split rights create seams, and seams are where changes collide.

They chose one change owner for the bus, the platform team, with two modifications. The data team gets delegated rights over its own topics inside agreed limits, and platform must respond to a change request within three working days or the request is treated as approved for non-routine changes (routine ones need no approval); audited or regulated change classes are excluded and always need an explicit approval. The agreement states plainly what silence means, because "consult as appropriate" had been the cause of half the argument. Split rights make sense when two teams really do use different parts of a system and rarely meet; here they met constantly.

### Decision point 7: the rule while the question is still open

The agreement would take two weeks. In the meantime changes still had to happen. The options were the status quo, a freeze or change-by-exception with a named approver.

The status quo let whoever had access keep changing things, which is exactly what had caused the incident. A freeze was blunt and would have stopped data work the director cared about. They chose exceptions with a named approver: security fixes and incident repairs proceed at once and are reviewed the next working day; anything touching retention, partitions or access waits for a joint approval from one named person on each team, with a one-day target. It cost some speed and bought two quiet weeks.

### What went wrong

Three things, in the order they happened.

First, Noor's original message to Tomas, the "all changes go through my team" one, went to both teams. It was a defensible position stated badly, and engineers on both sides read it as a declaration of war. It took the whole first call to undo the tone. The lesson is to write the first message as if the engineers will read it, because they will.

Second, the joint ledger was almost built without the data team's engineers being told. A data engineer found out a ledger existed from the platform team's channel and assumed it was a case being assembled against his team. A short note from Tomas, sent before the data was pulled, would have fixed it, and a late one did, but it cost a week of quiet.

Third, the agreement was first drafted by Noor alone and sent to Tomas as "here is what I think we should do". He signed none of it. The second attempt was written in one shared document, line by line, and the difference in how it was received was large. People defend what they drafted. A document one manager writes and the other reviews is two documents.

## The working agreement

The agreement is a short bilateral document, signed by both managers and by their shared director, and referenced from the team charter ([[team-charter]]) so that anyone reading the charter finds it. It should say who does what in plain words and give numbers where numbers are needed. The one that follows is a template to adapt; the values are examples from the case, not recommendations.

```markdown title="shared-system-working-agreement.md"
# Working agreement: <system>

Teams: <team A> and <team B>
Managers: <name>, <name>. Arbiter: <name> (rights and priorities),
<name> (technical design). Decides which door a question goes through: <name>.
Agreed: <date>. Review date: <date>, and after any incident caused by a change.

## Scope

Components: <list>. Environments: <list>. Out of scope: <list>.

## Who does what

| Area               | Decides      | Consulted          | Notes                                                            |
| ------------------ | ------------ | ------------------ | ---------------------------------------------------------------- |
| Design             | <team>       | <team>             | Big changes via the RFC                                          |
| Routine change     | <team>       | informed afterward | Defined below                                                    |
| Non-routine change | <team>       | <team>, 3 days     | Silence = approved (not for audited or regulated change classes) |
| Irreversible       | <both teams> | arbiter if split   | Named approver each side                                         |
| Release            | <team>       |                    |                                                                  |
| Access grants      | <team>       |                    | Reviewed quarterly                                               |
| On-call            | <team>       | <team>             | Escalation path below                                            |
| Budget             | <team>       |                    | Shared reporting                                                 |

## Change classes

- Routine: reversible within one working day, one team's resources only,
  listed in the annex. No approval; post in <channel>.
- Non-routine: crosses teams or touches shared capacity. Request in <tracker>.
  Response within 3 working days; no response means approved, except for audited or regulated change classes, which always need an explicit approval.
- Irreversible or high blast radius (data loss, access model, retention):
  both named approvers sign, in writing, before the change.

## Emergency changes

Anyone on the rota may change what is needed to stop harm. Post it in
<channel> at once and review it within one working day.

## Escalation

Escalate when: no decision after two meetings; a production change is blocked
beyond its response time; a live risk is unmitigated; either side asks to
change who owns something. Both managers send the joint fact base and each
side's position in its own words. Neither escalates without telling the other first.

## Interim rule and review

<What applies until signed.> Review on the date above, and early if the
agreement is missed twice in a quarter.
```

The agreement should also be enforced where it can be. If your platform supports code-owner rules, such as those in GitHub or GitLab, require approval from the named owner for the paths in the "non-routine" and "irreversible" rows, so the pipeline asks the question and nobody has to remember to. Check your product's current documentation for the exact settings, which change over time.

A pre-agreed policy between teams is not a new idea. The error-budget approach in Google's SRE book (and the example policy in its companion, The Site Reliability Workbook) is an agreement made in advance between product and reliability teams, with stated actions when the budget is spent, so nobody negotiates in the middle of an incident. Elinor Ostrom's work on shared resources, which is about commons and not about software, lists clear boundaries, rules fitted to local conditions, monitoring and cheap conflict resolution among the conditions of arrangements that last. I use it as an analogy and no more. The shape is the same: boundaries, who watches, and a cheap way to settle a disagreement.

## Escalation rules that keep the relationship intact

Escalation is not a failure, and not escalating is not a virtue. The question is how. Three rules did most of the work in the case.

1. **Triggers are written down.** Two meetings without a decision, a blocked production change past its time limit, a live unmitigated risk, or a request to change who owns something. Without triggers each manager decides privately when patience has run out, and the other finds out when Elif's calendar invitation arrives.
2. **Escalate a fact base and two positions, not a complaint.** The document that goes up has the shared ledger, the points of agreement, and each manager's position in their own words and approved by them. [[cross-org-politics-and-sponsorship-for-staff-engineers]] has the joint-document pattern, and I will not repeat it here. A document both managers could sign is a document the arbiter can decide on quickly.
3. **Tell the other manager first.** Going around a peer, even politely, converts a disagreement into a breach of trust and makes every later agreement harder. A one-line message ("I am going to ask Elif to decide the retention question on Thursday; here is what I will send") costs nothing and keeps the dispute about the question. [[managing-up-and-your-manager]] covers the tone to take upward; [[skip-level-conversations-for-managers-of-managers]] helps if the director is one conversation removed from the details.

## Protecting engineers from the crossfire

The engineer in the opening message did nothing wrong. The agreement fixes the structure; the engineers need a few rules of their own, said out loud, because they are the ones who will be punished by ambiguity.

- **One day-to-day contact for the system and one channel per change request.** The contact is a named person on the owning team, not a manager.
- **Engineers never carry messages between managers and never choose whom to follow.** If instructions conflict, the engineer says so in the request thread, and the two managers settle it in a day or the arbiter does. Nobody is asked to guess.
- **Keep the dispute out of one-to-ones and team channels.** Tell the team the rule and the channel: "Until the agreement is signed, changes to the bus go through this request thread and this person approves them." Do not tell them the argument. That is not secrecy; it is not making them take sides.
- **Never use the rota, a freeze or access as leverage.** If the platform team's on-call is the only protection the data team has and it is withdrawn in anger, people get paged at night for the managers' quarrel. [[on-call-health]] explains what that costs.
- **Watch for the quiet signs.** Engineers waiting for permission they do not need, pull requests sitting in limbo, the same change being done twice, and people going silent about the system in channels where they used to ask questions. Any of them means the crossfire has reached the team.

Part of this is about you, as one of the two managers. [[leading-through-a-reorg-you-disagree-with]] lists the habits to avoid when you disagree with a decision above you, and they apply here. Two risks are specific to peers. One is recruiting your own team to your side, usually unintentionally, by repeating the grievance in a stand-up. The other is reading a peer's delay as a slow decision when it may simply be the time their own process takes. Ask before you assume.

## Keeping it alive after it is signed

The agreement ends the dispute only if it is used. Put the review date in both managers' calendars. Review early after any incident caused by a change, or after a reorg that moves people between the teams. Record each review in a line or two, in the way [[decision-journal-and-post-decision-reviews]] describes, so the next change to the agreement starts from what happened and not from memory. If the arbiter's decisions begin to pile up on the same question, the agreement has a hole there and needs editing, not another ruling.

If one team will eventually hand the system to the other, that is a separate piece of work, and [[service-handover-between-teams]] has the gates for it. If the real issue is that the system has no clear purpose in the platform at all, look at [[platform-team-operating-model]].

## Artefact: the change ledger

The script counts commits to a path over a recent window and sorts them by team, using a CSV that maps engineer emails to teams. It does not name individuals in its output. It needs only git and standard tools, runs under bash (call it with bash, including from a zsh prompt), matches emails case-insensitively, and refuses to run on missing input rather than guessing. Review it before running it on any repository, and tell the engineers whose history it reads what it is for.

```bash title="change-ledger.sh"
#!/usr/bin/env bash
# change-ledger.sh: who actually changes a system? Counts commits per team.
set -Eeuo pipefail

usage() {
  cat <<'USAGE'
Usage:
  change-ledger.sh TEAMS_CSV REPO_DIR PATH MONTHS
  change-ledger.sh --stdin TEAMS_CSV        (emails, one per line, on stdin)

TEAMS_CSV has lines of the form: email,team
USAGE
}

die() { echo "error: $*" >&2; exit 1; }

count_by_team() {
  local map=$1
  sort | uniq -c | awk -v map="$map" '
    BEGIN {
      while ((getline line < map) > 0) { sub(/\r$/, "", line); split(line, f, ","); team[tolower(f[1])] = f[2] }
    }
    { e = tolower($2); t = (e in team) ? team[e] : "unmapped"; n[t] += $1; total += $1 }
    END { for (t in n) printf "%-10s %4d %6.1f%%\n", t, n[t], 100 * n[t] / total }
  ' | sort -k2,2nr
}

main() {
  case "${1:-}" in
    -h|--help) usage; exit 0 ;;
    --stdin)
      [[ $# -eq 2 ]] || { usage >&2; exit 2; }
      [[ -r $2 ]] || die "cannot read teams file: $2"
      count_by_team "$2"
      ;;
    *)
      [[ $# -eq 4 ]] || { usage >&2; exit 2; }
      local map=$1 repo=$2 path=$3 months=$4
      [[ -r $map ]] || die "cannot read teams file: $map"
      git -C "$repo" rev-parse --git-dir >/dev/null 2>&1 || die "not a git checkout: $repo"
      [[ $months =~ ^[0-9]+$ ]] || die "MONTHS must be a whole number"
      git -C "$repo" log --no-merges --since="$months months ago" \
        --format='%ae' -- "$path" | count_by_team "$map"
      ;;
  esac
}

main "$@"
```

Try the counting logic without a repository first, with made-up addresses. The `.test` domain is reserved and cannot belong to a real person.

```bash
printf 'ana@x.test,platform\nbo@x.test,platform\ncy@x.test,data\ndi@x.test,data\n' > teams.csv
printf 'cy@x.test\ncy@x.test\ndi@x.test\ncy@x.test\nana@x.test\nzed@x.test\ndi@x.test\nbo@x.test\ncy@x.test\ndi@x.test\n' \
  | bash change-ledger.sh --stdin teams.csv
```

Expected output:

```text
data          7   70.0%
platform      2   20.0%
unmapped      1   10.0%
```

On a real checkout the call is `bash change-ledger.sh teams.csv ./event-bus config/ 12`. The "unmapped" row is the useful one: it is the contractors, bots and leavers you forgot, and until it is small the percentages are not to be trusted. Commits count changes, not their size or risk, so read the output as a prompt for the conversation and not as a verdict. Incident causes, rota membership and the cost line have to come from your own records.

## Exercises

1. **Run the swap test.** Write your own dispute in two sentences, then swap you and your peer in them. If it survives the swap, with each of you now arguing the other's side, it is a seat problem and an agreement will help. If it disappears, the problem is personal and needs a different route, with HR where it touches conduct.
2. **Write the interests table** for a dispute you are in. Fill the "interests" row before the "position" row, and then mark which interests actually conflict. Expect fewer than you thought. Share only the table, never the notes behind it, with your peer.
3. **Draft three rows of the agreement** from the template for a system you share: one routine change, one non-routine, one irreversible. For each, write the approver, the response time and what silence means. Then show a peer who uses the system and ask what they would still be unsure about. Anything they hesitate over is a gap.
4. **Dry-run the escalation.** Write the one-line message you would send your peer before going to your director, and the three headings of the document you would send. If you cannot write the peer's position in words they would accept, you are not ready to escalate.

## Common mistakes

- Arguing about the word "owns" when the real issue is who pays, who is paged or who is blamed.
- Letting ownership fall to whoever has merge or production access.
- Writing a vague agreement ("consult as appropriate") with no thresholds, times or named arbiter.
- Drafting the agreement alone and sending it for signature, so there are really two documents.
- Getting only one manager's signature, so their director overrules it later.
- Leaving out a review date, so the agreement hardens into the next dispute.
- Asking engineers to choose between two managers, or to carry messages between them.
- Escalating a complaint instead of a joint fact base and each side's position, or escalating without telling the peer.
- Using the rota, a freeze or access grants as leverage.
- Dressing up a personal conflict as a technical one and running a design review to settle it.
- Requesting data without saying why, and then being surprised at the stories people tell.

## Sources

- Roger Fisher and William Ury, _Getting to Yes_ (1981; 2nd ed. with Bruce Patton, 1991).
- Kerry Patterson, Joseph Grenny, Ron McMillan and Al Switzler, _Crucial Conversations_.
- Elinor Ostrom, _Governing the Commons_ (Cambridge University Press, 1990).
- Betsy Beyer, Chris Jones, Jennifer Petoff and Niall Richard Murphy (eds.), _Site Reliability Engineering_ (O'Reilly, 2016), on error-budget policy. Check the chapter for exact wording.
- GitHub and GitLab documentation on code owners, for the current approval settings.

## Related

- [[managing-conflict]]
- [[delegation-and-ownership]]
- [[team-charter]]
- [[leading-through-a-reorg-you-disagree-with]]
- [[cross-org-politics-and-sponsorship-for-staff-engineers]]
- [[sunsetting-a-platform-you-built]]
- [[managing-up-and-your-manager]]
- [[skip-level-conversations-for-managers-of-managers]]
- [[service-handover-between-teams]]
- [[decision-journal-and-post-decision-reviews]]
- [[on-call-health]]
- [[team-reorg-runbook]]
- [[platform-team-operating-model]]
- [[psychological-safety-in-platform-teams]]
- [[stakeholder-communication]]
- [[tech-lead-influence-without-authority]]
