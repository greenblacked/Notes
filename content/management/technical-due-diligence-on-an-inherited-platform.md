---
title: "Technical due diligence on a platform, team or vendor you inherit"
description: "Find the real risk, cost and ownership of a platform, team or vendor you take over, with an inventory, a contract review and a first-30-days findings memo."
type: guide
tags:
  - management
  - leadership
  - security
  - cost
created: 2026-12-03
modified: 2026-12-03
draft: false
---

What you inherit is not a platform, a team or a contract; it is the absence of a reliable picture of any of them. The systems run, the invoices get paid, and somebody's calendar holds a renewal date nobody else has seen. Until you build the picture yourself, every decision you take is made on the previous owner's memory, and the first surprise will land on your desk with your name on it.

A structured review beats a feeling for a plain reason: the feeling is built from whatever you happened to hear first. The outgoing lead is calm, so the platform feels fine. The wiki is tidy, so the documentation feels trustworthy. A structured review forces the same questions at every system, records how you know each answer, and shows you the gaps as a shape rather than a mood. It also gives you something to hand to a manager, a security lead or procurement that is not an opinion.

Three neighbouring notes cover different ground. [[first-90-days-as-em]] is about people: the listening tour, the team's expectations, your own start. [[tooling-consolidation-after-an-acquisition]] is about merging two estates once you know what both contain. [[devops-vendor-and-licence-management]] is about owning vendors and licences steadily after you know what you have. This note sits in front of all three. It is the first month of finding out what you have, what it costs, what can hurt you and who is on the hook, for a platform, a team or a vendor relationship that arrived with a short handover and an optimistic wiki.

> [!warning] Not legal or HR advice
> Contract terms, notice periods, confidentiality duties during an acquisition, and the personal data and employment terms of an inherited team belong to procurement, legal and HR. You gather facts, such as dates, clauses you have noticed and who has access, and you ask them what they mean and what you may do. You do not interpret a notice clause yourself, and you do not circulate staff records or performance details that came with the handover.

> [!info] Scope and what is not verified
> The thirty-day story is invented and its numbers are its own, not measurements. The commands near the end are read-only examples that I did not run for this page, so check their flags against the documentation for your tool versions. I did not re-check the books and pages under Sources against these notes.

## What you are actually taking over

Handovers describe systems. What you need is a set of answers about each system, and the handover usually supplies about a third of them. The questions are the same for a CI platform, a data store, a team's pile of scripts or a managed-service provider:

- What exists, and what depends on it? The consumers matter more than the thing itself, because consumers are who complains when you change it.
- Who owns it today, as a named person, and who is on call for it?
- Who pays, from which budget, by which route? A card in someone's name and another team's cost centre both count as findings.
- Who and what can touch it: people, groups, service accounts, long-lived keys, vendor access, network paths?
- What data does it hold or move, and how sensitive is it?
- What contract, licence or renewal sits behind it, with the notice date as well as the renewal date?
- What reaches end of life soon, and who knows? [[end-of-life-tracking-platform-versions]] has the tracking side.
- Can it be restored, and has anyone ever done so, rather than merely configured backups?

Every answer should carry a note on how you know it. I use three grades: stated (someone told me or a document says so), seen (I looked at the system or the bill myself) and tested (I exercised it, such as a restore). Most of an inherited estate arrives as "stated". The work of the first month is moving the rows that can hurt you from stated to seen, and a few of them to tested. Rows you never move stay honestly labelled, which is already more than most handovers manage.

The handover also hides a quieter category: things that are nobody's. A system nobody mentions is not necessarily dead; it may be a scheduled job somebody wrote once, running from a host that nobody patches, feeding a report that somebody in finance reads on the first of the month. [[bus-factor-and-knowledge-transfer]] describes how knowledge concentrates in one head. In a dissolved team it is worse, because the heads are going to different places, and some of them are already gone.

## Thirty days with a dissolved team's platform

The organisation and the people below are invented. A mid-sized company dissolves its infrastructure-tools team after a restructure. Two of its responsibilities land with a different engineering manager whose own background is application delivery: a CI and artifact platform, with build runners, an artifact repository and the release pipelines of about forty repositories, and a contract with a managed-service provider that handles out-of-hours cover and some patching. The outgoing lead is joining another division and has two weeks left in the role. The rest of the old team has already been dispersed.

### Day 1: a handover that was not one

The handover meeting lasted forty-five minutes. The outgoing lead was generous and in a hurry, and walked through the platform as a tour: here are the runners, here is the repository, here is how releases flow, here is the provider's phone number. The wiki they pointed to had a good architecture page and a runbook index, and the last meaningful edit on most pages was about two years old.

The manager had two options for the first week. One was the tour again with the product teams, listening and reassuring, which is what the new-role advice in [[first-90-days-as-em]] points towards and which would feel like progress. The other was a structured inventory, run in parallel with the outgoing lead's last fortnight so that every question could be put to a person who knew the answer. The manager chose the inventory, on the reasoning that the outgoing lead was the only source who would ever be this cheap to ask, and that a tour would have produced a warm feeling and no list. That choice had a price: the manager's first week with the product teams was thin, and two team leads concluded that the new owner was distant. That was repaired later with a plain explanation, and I would not change the choice.

### Days 2 to 5: the inventory

The inventory had a row per system and the columns in the template below. The manager worked through eight lenses: systems, access paths, data, money, contracts and dates, people and on-call, end-of-life, and backups with restore evidence. The outgoing lead got a shared document and two hour-long sessions, one on day two and one on day four, to correct it. The rule for the sessions was that every statement had to be backed by something the manager could look at afterwards: a console page, a bill, a configuration file. The outgoing lead found this faintly irritating and then, by day four, started volunteering things.

By the end of day five there were eleven rows, three of which the wiki had not mentioned at all. The shape of what turned up is the useful part:

- Three systems had no owner anyone could name: a pool of older build runners, a scheduled job that replicated artifacts to a second region, and a small service that signed release bundles.
- The provider invoice was paid from the budget of a different department, which had absorbed it years earlier after a reorganisation and had no idea that the contract was now part of someone else's remit.
- The contract itself was found, after some searching, in a shared drive under the outgoing lead's name. It auto-renewed for twelve months, and the notice window closed in a little over two weeks.
- A service account key used by pipelines carried broad rights across the organisation, and it had been created by an engineer who had left the company.
- The artifact repository's backups were configured and green. Nobody could remember a restore.
- The runner pool's operating system image was close to the end of its vendor support.

None of this was dramatic on its own. Together it was the first honest picture of the estate, and it was a worse picture than the wiki had suggested.

### Day 5: freezing the ownerless systems

By the end of that first week, with the ownerless systems visible, the manager had to decide how to treat change. The options were to freeze all non-urgent changes to anything with no known owner until an owner existed, or to keep shipping as normal and hope that nobody touched the wrong thing. A full freeze across the platform was a third, more drastic option that the manager considered and dropped, because it would have stopped forty repositories' pipelines from evolving for no clear gain.

The choice was a light freeze with an exception path. Changes to the three ownerless systems needed the manager's approval, with a one-working-day answer. Changes to everything else carried on. Anyone on call could act in an emergency and tell the manager afterwards. The price showed up within the week: product teams were annoyed at being told anything at all, one team lead escalated because their release waited a day for a runner image change, and a few engineers read the freeze as distrust.

Looking back, the freeze itself was right and the announcement was weak. It went out as a paragraph in a channel. What it needed was the list of frozen systems, the reason in one sentence, the end condition ("until each has a named owner") and the emergency route, all in the same message. A freeze with a visible way out costs far less goodwill than one that seems to have no end.

### Day 8: a notice window about to close

By day eight the notice clause had been located and flagged to procurement, who confirmed the dates and confirmed that the manager was not the person to read it closely. The window closed in about two weeks. The manager had three choices.

Let the contract renew. This was the quietest option and also a twelve-month commitment to a provider whose performance the manager had not yet seen, entered into by default.

Give defensive notice. This kept all options open and carried the sharpest risk: there was no replacement cover arranged, the provider handled out-of-hours response for the runner pool, and a notice letter would reasonably make the provider less generous with the knowledge the manager still needed from them.

Negotiate a short extension through procurement. This traded money for time, a few months at the existing terms plus a price premium, with no commitment beyond them.

The manager took the third. Procurement did the talking; the manager supplied facts from the provider's ticket history, what the contract actually covered against what the product teams assumed it covered, and a rough view of the alternatives. It came at a worse unit price for the extension period and some goodwill at the provider, whose account manager made it clear that they had expected a routine renewal. The manager would repeat the choice, and would start the conversation a few days earlier so that procurement was not working to the window. For the longer decision about whether to renew, change or leave, [[contractors-and-managed-service-providers]] and [[build-vs-buy-devops-tools]] are the right frames, and [[vendor-and-support-escalation]] covers what to do when a provider's service falls short in the meantime.

### Day 12: the key a leaver created

The service account key had worried the manager since the inventory. It was long-lived, it had broad rights across the organisation, it belonged to a leaver, and nobody could say what used it. The choice was between rotating at once, which closes the exposure and may break unknown consumers during a working week, and discovering the consumers first, which keeps the exposure open for a few more days and risks breaking nothing.

The manager chose a time-boxed discovery of three working days, followed by rotation inside an announced window. Discovery used what was to hand: a search of repositories and CI variables for the key's identifier and for the service account's email address, a look at the audit logs for what the account had been doing, and questions to the outgoing lead and the product teams. What the logs record about a key's use depends on which audit log types are enabled in the project, so the manager treated an empty result as "not shown" rather than "not used". Two consumers surfaced, the artifact replication job and a release pipeline, and both were moved to new, narrowly scoped identities before the old key was touched. [[compliance/leaver-credential-revocation-devops-tools]] is the longer treatment of this class of problem, and [[offboarding-platform-engineers]] explains why such keys survive their creators.

Something still broke. A nightly job on a host nobody had listed exported build metadata into a reporting bucket, using the old key, and the first sign was an analyst's dashboard going empty the following morning. The repair took a few hours: a new, narrow identity for that job, and an apology to the analyst. The manager's own account of what went wrong is short. The announcement of the window went to the platform channel and the team leads, and nobody outside engineering saw it. The old key was also revoked at the end of the window, when it could have been disabled first, a reversible step that would have shown who complained before anything was gone for good. Next time the manager would send the window to every channel where a data or reporting consumer might read it, disable before deleting if the cloud's key tooling allows it (check the current documentation), and watch the logs for attempts to use the old key for a week before the final removal.

### Day 20: the memo that read as a headcount request

In week three the manager had also run a restore test of the artifact repository in a scratch environment, with one volunteer engineer, and it had brought back the database but not the older artifacts, because a storage path in the configuration was stale.

The first draft of the findings memo had fourteen items. The manager had two shapes to choose between: a long, alarming list of everything found, which has the merit of being complete, or a ranked memo in which each finding carried a likelihood, an impact and a confidence level. The manager went for the ranked version. It was fair and it was calm, and it was a mistake for a different reason from the one the manager had expected.

Leadership read it as a headcount request. The two highest-ranked items were "no owner" and "a restore that only half worked", and the natural remedy for both was people's time, so a memo that was meant to describe risk read as an argument for more staff. It sat with the head of engineering for a week and drew no decision, because a request for headcount goes into a different process, with a different calendar.

The second version was a single page. It opened with the three decisions needed, each with an owner and a deadline: renew, change or exit the provider contract before the extension ended; name an owner for the artifact store and fund the repair to its restore path; and decide whether to rebuild or retire the runner pool before its operating system image ran out of support. The evidence followed, ranked, with confidence levels and a plain list of what had not been checked. The three decisions took the same material and put the readers' attention on the ask. That version was read, discussed and acted on within the week. If the manager did it again, the one-page version would be written first and the full ranking attached.

### Day 30: what landed

By the end of the month the memo had been delivered and the three decisions were taken: the provider contract would be re-tendered during the extension, the artifact store had a named owner and a dated repair to its stale storage path, with the restore test to be repeated afterwards, and the runner pool had a rebuild date. The week-three restore finding would never have turned up from reading the backup dashboard, and it is the reason the "backup restore tested" column of the inventory has three states rather than two. The manager set a re-review for the end of the following quarter, put it in two calendars, not one, and wrote the decisions into a journal so that the reasoning would survive the next reorganisation ([[decision-journal-and-post-decision-reviews]] covers the habit).

## Choices a different lead would have made differently

None of the choices above is obvious, and I know good leads who would have taken other ones.

Speed against depth. A review you finish in a week is useful while the outgoing owner is reachable; a review that takes two months is more accurate and mostly late. My view is that the first pass should be fast and shallow across everything, followed by deep passes on the few rows that rank highest. Others prefer to go deep on one system at a time so that nothing is half-known. The fast-first approach risks a confident-looking inventory with soft cells, so the confidence column has to be honest.

Trusting the predecessor against verifying. Treating every statement as suspect is exhausting, insulting and slow. Treating them all as true is how you inherit their blind spots. The working compromise is to trust intentions and verify claims that carry risk: access, money, contracts and backups get checked; descriptions of how the architecture works get a lighter touch until something contradicts them. Some leads verify everything on principle and accept the speed cost.

Freeze against goodwill. There are two real camps. One freezes broadly, on the grounds that you cannot safely change what you do not understand. The other says a freeze burns trust you will need over the following year and relies on being careful instead. The comparison is easier to see side by side:

| Approach                       | What it protects                                   | What it costs                                                           |
| ------------------------------ | -------------------------------------------------- | ----------------------------------------------------------------------- |
| Broad freeze                   | You from changing something you cannot yet explain | Product teams' trust; delivery pace; a credibility problem if it drags  |
| Light freeze on ownerless only | The riskiest systems, with an emergency path       | A smaller version of the same irritation, plus the work of enforcing it |
| No freeze, extra care          | Goodwill and pace                                  | You carry the risk of an unlucky change landing on an unknown system    |

I prefer the middle row for a platform other teams ship through, and the first for something like a payments data store. Reasonable people pick the third when the estate is small and the team is close.

Risk in money against ordinal ranking. Putting a currency figure on each risk looks persuasive to finance and is mostly invented, because you do not have the loss data. An honest ordinal ranking (likelihood and impact on a short scale, plus how confident you are) is less impressive and much harder to defend wrongly. I use money only where it is a fact: what the contract costs, what a licence true-up would cost, what an idle resource costs per month. Some leaders work with rough expected-loss estimates and argue that refusing to quantify leaves the decision to whoever shouts loudest. That is a fair point, provided the estimates are labelled as estimates.

Involving security and legal early or after you have facts. Early involvement means they are not surprised, and it also means they may start a formal process on rumour. Waiting until you have facts means you arrive with something concrete and risk being accused of sitting on a problem. I involve procurement and legal as soon as I have a date or a clause, security as soon as I have a credential or a data class, and I tell my own manager the day I find anything that could embarrass them.

Who the memo is for. Executives need decisions, owners and deadlines. Your team needs the detail, the reasons and an honest account of what you do not know. One document can serve both if the structure leads with the ask and puts evidence below, as the story shows. Where the two audiences want different things, write two documents rather than watering down one. [[stakeholder-communication]] covers the habit of deciding what each reader needs to act on.

## Six ways the review goes wrong, and the first signs

The most common failure is an inventory built from documentation alone. It looks thorough, it is wrong in the places that matter, and it creates confidence you have not earned. The remedy is the stated/seen/tested grade on every row, and a rule that a row cannot leave "stated" for the top-ranked items until you have looked at the system.

The second is reading "no incidents" as "low risk". A quiet platform may be a stable platform, or it may be one nobody watches closely enough to notice failure. Ask what would tell you if it broke, and when it last did.

Third, taking the outgoing owner's word as fact. They are not lying; they are remembering, and memory is selective in exactly the places that hurt. Check the facts they are most certain about, politely, and use their time for the questions only they can answer.

Fourth, missing contract dates. Notice windows are the clearest example of a risk that has an exact deadline and no alarm. Find the dates in the first week, put them in a shared calendar with the owner's name, and then tell procurement.

Fifth, blaming predecessors in writing. A memo that says "the previous team failed to" is read by the previous team, their new managers and anyone who will later read your memo as a pattern. Describe the state of the system and what it needs. The people who built it made reasonable choices in a different situation.

Sixth, boiling the ocean. An inventory with sixty columns and a perfect row for every cron job will not be finished. Cover everything shallowly, rank, and go deep on the top few. [[tech-debt-management]] helps with the part that comes afterwards, deciding what to do about the debt you have found.

The early signs tend to show up in the first week, if you look for them:

- Nobody can name the owner of a system, or two people name different owners.
- A cost is paid from a personal card, a shared card or another team's budget.
- A credential has no rotation date, or is older than the people who might know what it is for.
- A renewal is tracked in one person's calendar.
- Backups run on a schedule and nobody has restored from one.
- The wiki is confident about the architecture and silent on the contract.
- Answers to a question change depending on who you ask.

Any one of these is common. Three on the same system is the one to read first.

## When I would skip most of this

A full review is expensive, and some situations do not call for one.

When the handover is small and well documented and the outgoing owner stays nearby. If you can ask the previous owner anything for the next six months, the cost of a gap is a message. A light inventory, the contract dates and one restore test are still worth the afternoon.

During a live incident. If the inherited platform is currently on fire, stabilise it first. The inventory is for when the pressure drops, and some of what you learn in the incident will be the best evidence for it. Write down what you find as you go, so the review starts from facts, not from a blank page.

When formal due diligence is running under an NDA as part of an acquisition. Follow that process. Do not run your own in parallel, because you may handle information you are not cleared to hold, and you may contradict a workstream that legal and the deal team are controlling. Your part is to provide facts to the people running it, and to start your own inventory once the deal terms allow.

## Inventory and memo templates

### The inventory

A markdown table works for a first pass and is easy to move into a spreadsheet later. Keep one row per system, and fill the confidence column as stated, seen or tested.

```markdown title="inventory.md"
| System | Owner | Consumers | Data class | Access paths | Monthly cost and who pays | Contract or renewal, notice date | End-of-life date | Backup restore tested | Runbook | Confidence             |
| ------ | ----- | --------- | ---------- | ------------ | ------------------------- | -------------------------------- | ---------------- | --------------------- | ------- | ---------------------- |
|        |       |           |            |              |                           |                                  |                  | never / partial / yes |         | stated / seen / tested |
```

Owner is a named person plus a deputy, never a team alias, and "unknown" is a legitimate entry that you then chase. Consumers usually come from repository search and log reading, not conversation. Cost names the budget the money comes from, since that is the first thing procurement asks.

### The ranking rubric

Likelihood and impact on a three-point scale are enough. More levels create false precision. Add a confidence column so the reader can tell a rank you checked from one you inferred.

```text title="risk-rubric.txt"
Likelihood   1 = would need an unusual event
             2 = plausible within a year
             3 = already happening or expected within a quarter

Impact       1 = inconvenience, fixed within a day
             2 = customer-visible or a team blocked for days
             3 = data loss, security exposure, contractual or regulatory consequence

Score        likelihood x impact  (1 to 9). Read 6 and 9 first.

Confidence   stated  = someone told me
             seen    = I looked at the system, bill or contract
             tested  = I exercised it

Finding | Likelihood | Impact | Score | Confidence | Owner | Decision needed by
```

Rank by score, and use confidence as a tiebreaker in the opposite direction from the usual instinct: a score of six that you have only been told about is a reason to go and look, and a six you have seen is a reason to act.

### The first-30-days findings memo

Put the decisions first. The reader should be able to stop after the first block and know what you need from them.

```markdown title="findings-memo.md"
# Inherited platform review: first 30 days

## Decisions needed

1. <decision> | owner: <name> | needed by: <date> | consequence of no decision: <one line>
2. <decision> | owner: <name> | needed by: <date> | consequence of no decision: <one line>
3. <decision> | owner: <name> | needed by: <date> | consequence of no decision: <one line>

## Findings, ranked

| Rank | Finding | Likelihood | Impact | Confidence | Evidence (where I looked) |
| ---- | ------- | ---------- | ------ | ---------- | ------------------------- |

## Unknowns

What I could not establish, and what would settle each one.

## What I have not checked

Systems, accounts, contracts or data classes outside this review, so nobody assumes they were covered.

## Already done

Changes made in the first 30 days, with the date and who approved them.

## Next review

Date, owner, and the rows that move from stated to seen or tested before then.
```

### Read-only checks for GCP

These list information and change nothing. They assume `gcloud` and `jq` are installed and that you are authenticated with an account that may read the project's IAM policy. The commands were not run for this page, so check the flags and the output format against the current gcloud documentation. Set the variables first; the project ID and the service account email are the two values you must change, and they come from your inventory.

```bash title="gcp-readonly-checks.sh"
# Change these two for the project and service account you are reviewing.
PROJECT_ID="your-inherited-project-id"
SA="service-account-name@your-inherited-project-id.iam.gserviceaccount.com"

# Warn-only guards for an empty or placeholder value: the snippet carries on, and the commands will simply fail.
case "$PROJECT_ID" in ''|your-*) echo "warning: PROJECT_ID is empty or still the placeholder" >&2 ;; esac
case "$SA" in ''|*@your-*) echo "warning: SA is empty or still the placeholder" >&2 ;; esac

# Who holds owner or editor on the project.
gcloud projects get-iam-policy "$PROJECT_ID" --format=json \
  | jq -r '.bindings[]
      | select(.role == "roles/owner" or .role == "roles/editor")
      | .role as $role
      | .members[]
      | "\($role)\t\(.)"'

# User-managed keys on one service account, with their validity window.
gcloud iam service-accounts keys list \
  --iam-account="$SA" --managed-by=user --format=json \
  | jq -r '.[] | "\(.name | split("/") | last)\t\(.validAfterTime)\t\(.validBeforeTime)"'
```

Keys with a validity window that ends decades from now, and members who are individuals instead of groups or workload identities, are the first things to read. [[compliance/access-reviews-gcp-and-gke]] explains how to turn the same lists into a recurring review, and [[compliance/vendor-soc2-report-review-for-devops-saas]] is the companion for the vendor's side: what their attestation covers and what it leaves to you.

## Common mistakes

- Building the inventory from the wiki and leaving the stated/seen/tested grade out, so soft facts look hard.
- Letting the outgoing owner leave before you have asked the questions only they can answer.
- Treating a notice window as a renewal date, and finding out about the difference when it has closed.
- Rotating a credential without looking for its consumers, or looking for consumers and never rotating.
- Revoking when you could disable, and losing the cheap way back.
- Writing the memo as a list of everything wrong, in an order that follows the discovery rather than the risk.
- Letting the memo's remedies read as a headcount request when the real ask is a decision.
- Reviewing once and never again. The re-review date is the part of the memo most likely to be dropped, and the part that keeps the picture current.

## Sources

- Michael D. Watkins, _The First 90 Days_, updated and expanded edition (Harvard Business Review Press, 2013).
- Camille Fournier, _The Manager's Path_ (O'Reilly, 2017).
- [Google Cloud, IAM documentation](https://cloud.google.com/iam/docs).
- Betsy Beyer et al., _Site Reliability Engineering_ (O'Reilly, 2016), [available from Google](https://sre.google/books/).

## Related

- [[first-90-days-as-em]]
- [[tooling-consolidation-after-an-acquisition]]
- [[devops-vendor-and-licence-management]]
- [[build-vs-buy-devops-tools]]
- [[contractors-and-managed-service-providers]]
- [[bus-factor-and-knowledge-transfer]]
- [[offboarding-platform-engineers]]
- [[end-of-life-tracking-platform-versions]]
- [[tech-debt-management]]
- [[stakeholder-communication]]
- [[vendor-and-support-escalation]]
- [[compliance/vendor-soc2-report-review-for-devops-saas]]
- [[compliance/access-reviews-gcp-and-gke]]
- [[compliance/leaver-credential-revocation-devops-tools]]
- [[inheriting-a-failing-or-low-trust-team]]
- [[decision-journal-and-post-decision-reviews]]
