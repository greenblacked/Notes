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
modified: 2026-12-02
draft: false
---

Platform documentation rarely fails because nobody can write. It fails because nobody is responsible for it after the first version ships. A runbook that was right in March is wrong by September, and the person who finds out is the on-call engineer at 03:00. This note describes how to give documents owners, review them on a cadence, make them part of done, reward the people who maintain them and delete what is no longer true.

> [!info] Scope and what is not verified
> This is a practice guide. The script below was not run, the examples and names are invented for illustration, and the sources were not re-checked. Adapt the cadence and tooling to your organisation.

## Why platform docs rot

Documentation decays for a small number of repeatable reasons.

- **No owner.** A page belongs to "the team", so nobody feels able to correct it or delete it.
- **Written once, at launch.** The document is a launch deliverable, not part of running the service, so it is never touched again.
- **Kept far from the code.** A wiki page does not appear in the merge request that changes the behaviour, so nobody thinks to update it.
- **Nobody runs it.** A runbook that has never been followed step by step contains commands that no longer exist.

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

- **CODEOWNERS makes the owner the reviewer.** A rule such as `/docs/runbooks/payments-* @example-org/team-payments-platform` makes the owning team a requested reviewer for those files. Approval is enforced only when code owner approval is required on the protected branch (GitHub branch protection or rulesets; GitLab protected branches, paid tiers). Check your platform's current docs.
- **Owners are teams, not only people.** A named person is a single point of failure; a team alias survives leave and reorganisation.
- **When an owner leaves, docs move with the service.** Reassign ownership as part of the handover in [[offboarding-platform-engineers]], and check that no document points to a person who has gone.

## A review cadence

Review effort should follow risk. Use the tiers in [[standards/service-tiering-standard]]: the runbooks of the most critical services are reviewed most often, and those of low-tier services less often. Three triggers work together.

1. **On every change to the system.** If a merge request changes behaviour, the document changes in the same merge request (see the next section).
2. **On a schedule.** A periodic sweep catches the documents nobody had a reason to touch. Set the interval per tier, for example shorter for tier 1 than for tier 3.
3. **After an incident.** If a runbook was wrong or missing, fix it as a postmortem action.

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

- **Reviewers check it.** The review checklist in [[standards/code-review]] should include "did the runbook and README change with the behaviour?" A reviewer who approves a behaviour change with no document change should ask why.
- **Every new alert ships with a runbook.** This is already a rule in [[standards/alert-and-runbook-standard]]; the template makes it hard to forget.
- **Production readiness.** A new service does not go live without owned documents; see [[standards/production-readiness-review]].

## Rewarding documentation without it becoming glue work

Documentation is valuable and easy to ignore, which makes it a form of unrewarded glue work (see Tanya Reilly, _Being Glue_) that falls to the same few people, often those least able to afford it.

- **Count it as evidence.** Reviews and promotions should treat a maintained runbook, a clear explanation or a retired wrong page as real impact. Name this in [[career-ladder-devops]] and use it in conversations under [[performance-feedback]].
- **Rotate the sweep.** The scheduled review should move between people each cycle, so it does not become one person's permanent chore.
- **Name authors.** When a document helped in an incident or a migration, credit its author in the demo or review meeting; see [[team-rituals-and-meeting-cadence]].
- **Give it time.** Planned capacity for documentation is a sign that the team means it.

## Measuring documentation health

Measure whether documents are trusted and current, not whether they exist.

- **Services with an owned runbook.** Take the share from the coverage matrix in [[bus-factor-and-knowledge-transfer]].
- **Overdue reviews.** The count from the sweep script, by tier.
- **Postmortem actions that cite missing or wrong docs.** Track these in the programme described in [[incident-review-programme]]; a falling trend suggests documents are being used and fixed.
- **Runbooks exercised in game days.** A runbook that a person has followed recently is worth more than one that has only been reviewed.

Avoid page views as a goal: a page with many views may be confusing, and a page with few may be a runbook that is rarely needed. Do not set target numbers; use the trends to decide where to spend time.

## Deleting and archiving

Wrong documentation is worse than none, because readers follow it with confidence.

- **Archive with a pointer.** Move retired pages to an archive and leave a short note naming the replacement or the reason it ended.
- **Delete duplicates.** Two documents describing the same procedure will drift apart. Keep the one the owner maintains and redirect the other.
- **Remove what the sweep cannot save.** If nobody will own a page, that is the answer.

## Common mistakes

- **A wiki nobody owns.** A shared space with no owners fills with pages nobody can judge. Give every page an owner or retire it.
- **Review dates nobody enforces.** A `last_reviewed` field that no pipeline or person checks is decoration. Run the sweep and act on the result.
- **Docs only at launch.** Treating documentation as a launch task guarantees decay. Make it part of done for every change.
- **The same person always writing.** It creates a bottleneck and a bus-factor risk, and it burns out the person who cares most. Rotate and reward.
- **Measuring page count.** More pages are not better; stale pages are a liability. Measure ownership and freshness instead.
- **Runbooks never run.** An unexercised runbook is a guess. Use game days and real incidents to prove them.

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
