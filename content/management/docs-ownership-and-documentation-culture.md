---
title: Documentation ownership and a documentation culture for a platform team
description: Give every platform doc and runbook an owner, review it on a cadence, make docs part of done and reward the work without turning it into glue work.
type: guide
tags:
  - management
  - leadership
  - team-process
  - reliability
created: 2026-12-02
modified: 2026-12-03
draft: false
---

Platform documentation rarely fails because nobody can write. It fails because nobody is responsible for it after the first version ships. A runbook that was right in March is wrong by September, and the person who finds out is the on-call engineer at 03:00. This note describes how to give documents owners, review them on a cadence, make them part of done, reward the people who maintain them and delete what is no longer true.

> [!info] Scope and what is not verified
> This is a practice guide. The script below was not run, the examples and names are invented for illustration, and the sources were not re-checked. Adapt the cadence and tooling to your organisation.

## Why platform docs rot

The page that would have saved an hour on Thursday night was open in a tab again. (A made-up team, but you may recognise it.) It named a command that was retired two quarters ago, and everyone knew it was "probably a bit old". Nobody fixed it, because nobody could say whose job it was.

That is the usual shape of decay, and it has a handful of repeatable causes. A page that belongs to "the team" belongs to nobody, so nobody feels able to correct it or delete it. Documents written as a launch deliverable are never touched again, because they were never part of running the service. A wiki page does not turn up in the merge request that changes the behaviour, so nobody thinks to update it. And a runbook that has never been followed step by step almost always contains a command that no longer exists.

Knowledge that lives only in documents nobody trusts is the same risk as knowledge that lives only in one head. The coverage view in [[bus-factor-and-knowledge-transfer]] is the companion to this note.

## Kinds of documentation

Different documents have different jobs, and mixing them makes all of them worse. The Diátaxis framework separates four needs: learning, doing, looking up and understanding. Platform teams add three kinds of their own.

| Kind         | Purpose                                                                | Typical owner                   | Lives in                                      |
| ------------ | ---------------------------------------------------------------------- | ------------------------------- | --------------------------------------------- |
| Tutorial     | Teach a newcomer by doing a small, safe task                           | Team that runs onboarding       | Docs site or the repository `docs/` directory |
| How-to guide | Get a specific job done, such as rotating a certificate                | Service owner                   | Next to the code                              |
| Reference    | Look up facts: inputs, outputs, limits, defaults                       | Service owner, often generated  | Generated from code where possible            |
| Explanation  | Explain why the system is shaped this way                              | Tech lead or architect          | Docs site                                     |
| Runbook      | Act on an alert or incident ([[standards/alert-and-runbook-standard]]) | On-call team for the service    | Linked from the alert, kept with the service  |
| ADR          | Record one architectural decision ([[adr/index]])                      | Author, then the decision forum | Decision log, immutable apart from status     |
| RFC          | Argue a proposal before a decision ([[rfc-and-design-review-process]]) | Proposal author                 | Review tool or repository                     |

## Every document has an owner

An owner is a person or a team who answers "is this still true?". Tie documents to the service ownership table in [[delegation-and-ownership]], so a document inherits the owner of the service it describes and ownership is not a second list to maintain.

Keep the owner and the last review date in the document itself, where the reader sees them. For Markdown with frontmatter, two fields are enough. The names below are invented for illustration.

```yaml title="docs/runbooks/payments-queue-backlog.md (frontmatter, illustrative)"
---
title: Payments queue backlog
owner: team-payments-platform
last_reviewed: 2026-11-18
---
```

CODEOWNERS is the cheapest way to make the owner the reviewer. A rule such as `/docs/runbooks/payments-* @example-org/team-payments-platform` makes the owning team a requested reviewer for those files. Approval is enforced only when code owner approval is required on the protected branch (GitHub branch protection or rulesets; GitLab protected branches, paid tiers), so check your platform's current docs before you rely on it.

I would make owners teams rather than only people. A named person is a single point of failure, while a team alias survives leave and reorganisation. When someone does leave, the documents move with the service: reassign ownership as part of the handover in [[offboarding-platform-engineers]], and check that no document still points to a person who has gone.

## A review cadence

Review effort should follow risk. Use the tiers in [[standards/service-tiering-standard]]: the runbooks of the most critical services are reviewed most often, and those of low-tier services less often. Three triggers work together.

1. On every change to the system. If a merge request changes behaviour, the document changes in the same merge request (see the next section).
2. On a schedule. A periodic sweep catches the documents nobody had a reason to touch. Set the interval per tier, for example shorter for tier 1 than for tier 3.
3. After an incident. If a runbook was wrong or missing, fix it as a postmortem action.

A small script makes the sweep concrete by listing files whose `last_reviewed` date is older than a limit or absent. It was not run.

```bash title="stale-docs.sh (illustrative, not run)"
#!/usr/bin/env bash
set -Eeuo pipefail

usage() {
  echo "Usage: $0 <docs-dir> <max-age-days>" >&2
  exit "${1:-2}"
}

[[ "${1:-}" == "-h" || "${1:-}" == "--help" ]] && usage 0
[[ $# -eq 2 ]] || usage
docs_dir="$1"
max_age_days="$2"
[[ -d "$docs_dir" ]] || { echo "Not a directory: $docs_dir" >&2; exit 2; }
[[ "$max_age_days" =~ ^[0-9]+$ ]] || usage

# GNU date. On macOS use: cutoff="$(date -v-"${max_age_days}"d +%F)"
cutoff="$(date -d "-${max_age_days} days" +%F)"

while IFS= read -r -d '' file; do
  reviewed="$(sed -n 's/^last_reviewed:[[:space:]]*//p' "$file" | head -n 1 | tr -d '"' || true)"
  if [[ -z "$reviewed" ]]; then
    echo "MISSING  $file"
  elif [[ ! "$reviewed" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]]; then
    echo "INVALID  $file ($reviewed)"
  elif [[ "$reviewed" < "$cutoff" ]]; then
    echo "OVERDUE  $file (last reviewed $reviewed)"
  fi
done < <(find "$docs_dir" -type f -name '*.md' -print0)
```

ISO dates compare correctly as strings, which is why the script does not parse them. Run it in a scheduled pipeline and post the output to the team channel, rather than relying on someone remembering.

## Docs in the definition of done

A change is not done until the words match the behaviour. Make that visible in the merge request template.

```markdown title=".gitlab/merge_request_templates/default.md (illustrative)"
## Documentation

- [ ] README and how-to guides updated for this change, or not affected
- [ ] Runbook updated for any changed alert, command or dashboard
- [ ] New alerts link to a runbook
- [ ] `last_reviewed` bumped on every document I checked
```

GitLab can apply a template named `Default.md` as the project default; check the current GitLab docs for naming and version support.

A template only helps if reviewers read it. The review checklist in [[standards/code-review]] should include "did the runbook and README change with the behaviour?", and a reviewer who approves a behaviour change with no document change should ask why. Every new alert ships with a runbook, which is already a rule in [[standards/alert-and-runbook-standard]]; the template just makes it hard to forget. The same goes for new services: none goes live without owned documents, as set out in [[standards/production-readiness-review]].

## Rewarding documentation without it becoming glue work

Documentation is valuable and easy to ignore, which makes it a form of unrewarded glue work (see Tanya Reilly, _Being Glue_). It falls to the same few people, often those least able to afford it, and they are rarely the ones who get promoted for it.

The fix is mostly about what you notice and say out loud. Count it as evidence: reviews and promotions should treat a maintained runbook, a clear explanation or a retired wrong page as real impact, and you should name this in [[career-ladder-devops]] and use it in conversations under [[performance-feedback]]. Rotate the scheduled sweep between people each cycle, so it does not become one person's permanent chore. When a document helped in an incident or a migration, credit its author in the demo or review meeting; see [[team-rituals-and-meeting-cadence]]. And give it planned capacity, because time set aside is the clearest sign that the team means it.

## Measuring documentation health

Measure whether documents are trusted and current, not whether they exist. Four signals are worth watching:

- The share of services with an owned runbook, taken from the coverage matrix in [[bus-factor-and-knowledge-transfer]].
- Overdue reviews, the count from the sweep script, by tier.
- Postmortem actions that cite missing or wrong docs. Track these in the programme described in [[incident-review-programme]]; a falling trend suggests documents are being used and fixed.
- Runbooks exercised in game days. A runbook that a person has followed recently is worth more than one that has only been reviewed.

Avoid page views as a goal: a page with many views may be confusing, and a page with few may be a runbook that is rarely needed. Do not set target numbers; use the trends to decide where to spend time.

## Deleting and archiving

Wrong documentation is worse than none, because readers follow it with confidence. Retired pages should move to an archive with a short note naming the replacement or the reason it ended, so nobody hunts for them. Two documents describing the same procedure will drift apart, so keep the one the owner maintains and redirect the other. And if nobody will own a page and the sweep cannot save it, that is the answer: remove it.

## Common mistakes

- A wiki nobody owns fills with pages nobody can judge. Give every page an owner or retire it.
- A `last_reviewed` field that no pipeline or person checks is decoration. Run the sweep and act on the result.
- Treating documentation as a launch task guarantees decay. Make it part of done for every change.
- When the same person always writes the docs, you get a bottleneck and a bus-factor risk, and you burn out the person who cares most. Rotate and reward.
- More pages are not better; stale pages are a liability. Measure ownership and freshness instead of page count.
- An unexercised runbook is a guess. Use game days and real incidents to prove them.

## Sources

- Diátaxis, a systematic approach to technical documentation: <https://diataxis.fr/>.
- Write the Docs, Docs as Code: <https://www.writethedocs.org/guide/docs-as-code/>.
- Tanya Reilly, Being Glue: <https://noidea.dog/glue>.
- Titus Winters, Tom Manshreck and Hyrum Wright, _Software Engineering at Google_ (O'Reilly, 2020), chapter 10 Documentation, free at <https://abseil.io/resources/swe-book>.

The sources were not re-checked on 2026-12-02.

## Related

- [[bus-factor-and-knowledge-transfer]]
- [[delegation-and-ownership]]
- [[rfc-and-design-review-process]]
- [[standards/alert-and-runbook-standard]]
- [[offboarding-platform-engineers]]
- [[career-ladder-devops]]
