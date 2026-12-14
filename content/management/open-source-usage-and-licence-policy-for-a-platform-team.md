---
title: "Open-source usage and licence policy for a platform team"
description: "Write a short open-source policy: tiered intake, licence categories owned by legal, SBOM duties, contribution and fork rules, exceptions and who decides."
type: guide
tags:
  - management
  - supply-chain
  - compliance
  - team-process
created: 2026-12-04
modified: 2026-12-04
draft: false
---

An upstream project announces that its licence terms are changing from the next release. Somebody pastes the announcement into the team channel, and within ten minutes there are three replies: "does that affect us?", "we only run it internally", and "I think legal has a list somewhere." Nobody says who decides, because nobody knows. The service in question has been in production for a year, and the only record of why it was chosen is a chat thread nobody can find.

That is the situation this note is for. A platform team consumes more open-source software than any other team in the company, and it does so through many doors: libraries, Helm charts, Terraform modules and providers, CI templates, base images, self-hosted services. Most of the mechanisms for dealing with it already exist in these notes. [[compliance/open-source-license-compliance]] has the allow, review and deny tables and the CI gate, [[compliance/sbom-generation-and-storage]] has the generation jobs, and [[compliance/policy-exception-and-waiver-process]] has the waiver record. What is usually missing is the layer above them: who decides, on what evidence, how fast, and what happens when the answer changes after adoption. This note is about that layer, and it deliberately links to the mechanisms instead of repeating them.

> [!warning] Not legal advice
> This is an engineering and management guide, not legal advice. Which licences are acceptable, what they require for a given way of using the software, and what a licence change means for you are questions for legal counsel who know your products and contracts. Nothing here says that any licence is or is not suitable for any use, and the examples use placeholder identifiers on purpose. Regulation and standards change, so check the sources listed at the end before relying on any date or clause.

> [!info] Scope and what is not verified
> The team and its story are invented and illustrative, not a measured case, and nothing in it comes from a real organisation. The script was run against synthetic input on one Linux machine with Python 3 and was not tested on macOS. I did not open the primary text of the EU Cyber Resilience Act, the final CISA SBOM minimum elements or the OpenChain specification while writing, so dates and clause numbers are described as things to check, not as facts. This note covers open-source software only; paid licences, renewals and true-ups are in [[devops-vendor-and-licence-management]].

## Why "just use good judgement" stops working

Judgement works while the team is small enough that everybody knows what everybody else has installed. It stops working at the point where the estate outgrows memory, and that happens quietly, usually when the first person who chose half of it leaves.

Three failures tend to follow, and they are different in kind. The first is invisible adoption: a dependency arrives through a bot's merge request, a base image or a transitive package, and no human ever decided anything. [[patterns/automated-dependency-updates]] is a good mechanism for versions, and a poor one for choosing what to depend on. The second is decisions without a record. Somebody approved something in a chat thread eighteen months ago, with reasons that were sound then, and now there is no way to tell whether the reasons still hold. The third is the missing owner for change. Upstream projects relicense, lose their maintainers or get acquired, and if nobody is named to notice, the first alert is a customer questionnaire.

None of these is solved by a stricter rule. They are solved by three smaller things: a register that says what you use, an owner for each entry, and a clear statement of who may say yes. The rest of this note is that, in order.

## A relicensing announcement, and the quarter that followed

A platform team of about a dozen engineers at a mid-sized software company, an invented one, ran a self-hosted artefact cache that sat in front of every build. The upstream announced a licence change. The team's first response was reasonable and wrong: a senior engineer said it was internal tooling, so it was probably fine, and a colleague agreed. Fortunately a third person asked who "probably" belonged to.

### Week 1: finding out that nobody could answer the questions

The team lead asked legal for a view, and legal came back with questions the team could not answer in under a day. Was the cache only used by internal builds, or did anything it served end up inside images that customers received? Which version was running? Who had installed it, and under what terms had it been adopted? What else came from the same upstream? Legal were not being difficult. These are the facts a licence question depends on, and they are engineering facts, so they are the platform team's to produce.

It took three people most of the week. The answer to the first question turned out to be more complicated than anybody assumed, because one build stage pulled a base layer through the cache and the result was shipped. Nobody drew a conclusion from that, and nobody should have: the point is that the team could not even describe its own distribution model without digging, and that legal needed that description before they could say anything useful.

The lead noted the real finding. The problem was not the relicensing. It was that the team had no inventory, no named owner for the cache, and no route for the question to travel down.

### Weeks 2 to 3: deciding what the policy is for

Before writing anything, the lead wrote down the purpose in three lines: make it cheap to say yes to low-risk software, make it hard to adopt high-risk software by accident, and make sure that when something changes upstream a named person finds out. A policy that does all three is short. A policy that tries to be a licence guide is long and wrong.

The first decision was scope, and the team split it by how the software is used, because the risks are not the same:

1. Consumed as a library, chart, module, provider or CI template.
2. Run as a self-hosted service, which brings network exposure, privileged access and data.
3. Used as a base image or OS package, which is transitive and often unnoticed.
4. Forked or vendored, which brings patch debt.
5. Contributed upstream.
6. Own code published as open source.

They put commercial licences out of scope, on the grounds that [[devops-vendor-and-licence-management]] already deals with them and mixing the two leads to confusion about whose process applies. Open-core products sat on the boundary, and the rule was that procurement is told about them and the open-source policy still applies to the open part.

### Weeks 3 to 4: tiers, and the argument about the bots

The second decision was how much review each thing gets. Putting everything through one gate would have recreated the bottleneck described in [[saying-no-and-managing-the-platform-intake-queue]], and teams would have gone round it. The team settled on tiers, with criteria fixed in advance, an idea worth borrowing from that note.

| Tier | What it covers                                                                                                                                  | Who approves                                                        |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| 0    | A short list of widely used components the platform team has already reviewed, such as permissive-licence libraries with healthy maintainers    | Nobody, the list is the approval                                    |
| 1    | A new component that is not network-facing and has no privileged access                                                                         | The platform team, one reviewer                                     |
| 2    | Self-hosted services, anything with privileged access, anything touching customer data, anything in a licence class legal has marked for review | Platform, plus legal and security, plus the service's on-call owner |
| 3    | Declined, with the reason recorded                                                                                                              | Same as the tier it was refused at                                  |

Tier 0 was the argument. A pre-approved list is fast, and it also goes stale: the maintainers who made a library safe in one year can be gone the next. The compromise was that the list carries a review date on every line, and the register check below fails when that date passes.

The second argument was about bots. A dependency-update bot proposes version bumps, and the team's configuration also allowed it to add new packages when a manifest changed. One engineer's view was that the update policy in [[standards/dependency-update-policy]] already covered this. The lead's view, which won, was that a version bump of something already in the register is the update policy's business, while a package that is not in the register is intake, whoever or whatever proposed it. The practical rule was a CI check that fails a merge request adding a name not found in the register. It is a blunt instrument, and it was added because the alternative was a silent intake route.

### Week 5: who decides, and the person nobody asked

The third decision was the one the incident had exposed. The team wrote a small responsibility table and argued about every cell of it.

| Party                    | Decides or owns                                                                                                   |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Platform team            | The mechanism, the register, tier 0 and tier 1 approvals                                                          |
| Legal                    | The licence categories, how each applies to each way of using the software, any copyleft or licence-change review |
| Security                 | Vulnerability posture, anything network-exposed or privileged                                                     |
| Service owner or on-call | Whether the operating burden is acceptable: upgrades, patching, the pager                                         |
| Procurement              | Paid support, open-core products                                                                                  |

The cell that took longest was the on-call owner. The first draft left them out, as most drafts do, because they are neither a risk function nor a licence function. The lead had been through a bad night with a self-hosted component that three other people had approved and nobody had agreed to carry, and said so. The owner of the pager has a say on tier 2, and the register records them by name.

There was a tie-break rule too: if legal and the platform team disagree, the head of engineering decides within five working days, and the decision is recorded with its reasons. Without a time limit, the "escalation route" is a place where requests go to wait.

Central approval was the alternative to all this, and the team considered it seriously. It gives you consistency and little drift. It also gives you a queue, and the likely reaction to a queue is that people stop asking. Delegated tiers are faster and drift more. The tiers are the compromise, and they need maintenance, which is why the register has an owner and a yearly review.

### Weeks 6 to 8: contribution rules, and a leaked hostname

By now the team had a rule for what comes in. What goes out was still open. An engineer found a bug in a client library, wrote a fix on a Friday afternoon and opened an upstream issue to discuss it. The issue included a stack trace with an internal hostname and a pasted fragment of the build configuration. Nobody had told her not to, and nobody had told her she could. A colleague spotted it within the hour, the issue was edited and the hostname was reported to the security team, which treated it as a minor disclosure and asked for the hostname to be rotated out of public logs where that was possible.

> [!warning] Not legal or HR advice
> Whether an employee may contribute on company time, under which identity, and who may sign a contributor licence agreement or a developer certificate of origin on behalf of the company all depend on contracts, employment terms and local law. Ask HR and counsel to decide these. This note says what to settle, not what the answer is.

The questions the team put to HR and legal were these:

- Who may contribute upstream, and on whose time?
- Under which identity: a work address, a personal one, a shared team account?
- Who signs a CLA or sign-off, and can an engineer sign for the company, or must someone else?
- What may appear in a public issue or pull request? The team's own answer was no internal hostnames, no architecture, no customer names, no logs that have not been looked at by a person.
- Do we push a fix upstream, or keep a fork?

Legal answered the first four. The fifth is engineering's, and it is the one that causes patch debt. A fork gives you speed and control, and it also gives you a permanent job. The rule the team adopted was that a fork needs a named owner, a rebase cadence and a date by which the patch is upstreamed or the fork is dropped. They recorded that date in the register, in a column of its own, so that it could be checked.

### Weeks 8 to 12: rolling it out, and the mistake of rolling it out first

The first version of the rollout was wrong. The policy was written and published in week eight, with a note that new dependencies need intake. It went out before the register existed. The first month was a flood: every engineer who had a dependency in flight filed an intake request, the platform team had no inventory to check them against, and legal received a stack of questions that were really the same question. Two teams were blocked for a week on a library that was, in the end, already used everywhere.

The team reset and followed the order that [[writing-an-ai-assistant-policy-for-a-platform-team]] describes for a different policy: build the enablers first, then publish the rule. In practice that meant an inventory, built from the SBOMs the pipeline already produced; the register; the intake form; and the check script below. Existing dependencies were grandfathered into the register with a review date within a year, so nobody had to justify what was already there, only to own it. Only then was the one-page rule published, with a separate page of reasons for those who wanted them.

The register was seeded in a fortnight. The check script found, in its first run, a handful of entries with no licence data at all. That was expected. A generator reads whatever the package declares, and a gate catches missing data without catching wrong data, as [[compliance/open-source-license-compliance]] points out. Legal looked at the missing ones; the team did not guess.

### What happened to the cache

The self-hosted cache went through tier 2 review a few weeks late, with legal, security and the on-call owner all named. Legal gave a view based on the facts the team could now supply. The outcome is not the point of this note and it would be wrong to generalise from an invented case. What mattered is that the question had a route, a deadline and a record. The decision was entered with a review date, and a relicensing alert for that upstream was added to the register owner's watch list.

Two things went badly beyond the ones already described. Approvals were still happening in chat for a while, which defeated the point, and the fix was social: the lead replied to each one with the register link and nothing else. And the tier 0 list, once written, was initially too long, because everyone nominated their favourite library. It was cut back at the first review.

## The policy, in decisions

### Licence categories

Legal owns the lists and what they mean for each way of using the software. Engineering owns the mechanism that applies them. The categories usually take the form of three groups, such as allowed, needs review and not permitted, and the table in [[compliance/open-source-license-compliance]] is the place for them. What this policy should decide is the administrative side: who may move a licence from one group to another, how quickly legal responds, and what happens to existing dependencies when a licence is reclassified. Classify by SPDX identifier, not free text, and make an unknown or missing licence fail the gate rather than pass it.

Do not let the engineering team write the lists themselves "to get started". The temptation is strong, and the result is a set of legal conclusions that nobody with the standing to make them has made.

### SBOMs

Decide four things and write them down. What is required: a CycloneDX SBOM per image digest, generated in CI, as [[adr/0039-cyclonedx-as-canonical-sbom-format]] decides, with SPDX produced on request. Whether you also need a source-level SBOM that traces back to lockfiles, which helps when a build tool fetches things at run time. How long they are kept, which should follow the longest period you support a released artefact. And who may read them, since an SBOM is a map of your estate.

Regulation may also set a date by which you must be able to produce one. The EU Cyber Resilience Act is the example people mention. Secondary sources describe reporting duties for actively exploited vulnerabilities starting in September 2026 and machine-readable SBOM duties later, in December 2027, but I have not checked these against Regulation (EU) 2024/2847, and whether and how it applies to you is a question for counsel. Treat the dates as a prompt to check, not as an answer. The same caution applies to the CISA minimum elements: a 2025 draft is public, secondary sources report a final version in 2026 that changed from the draft, and I did not open it.

### Contribution and forks

The questions are in the section above. The policy-level rules are short: contributions need a named approver and a work identity; nothing internal appears in public issues or pull requests; a fork needs an owner, a rebase cadence and an upstream-or-drop date. For the individual's view, and the warning to check your own employer's rules first, see [[learn/asking-for-help-and-contributing-to-communities]] and [[learn/making-a-first-open-source-contribution-in-a-local-fork]]. For internal contributions, [[management/inner-source-platform]] covers CODEOWNERS and sponsors. Publishing your own code as open source needs a licence review, a security review and an owner, as [[sunsetting-a-platform-you-built]] says about retired code.

| Choice                          | For                                | Against                                      |
| ------------------------------- | ---------------------------------- | -------------------------------------------- |
| Central approval for everything | Consistent, little drift           | A bottleneck; teams fork or bypass           |
| Tiered intake                   | Fast for low risk, strict for high | Tier boundaries need upkeep                  |
| Upstream contribution           | Less patch debt, goodwill          | Employer policy, CLA burden, public exposure |
| Fork and maintain               | Control and speed                  | Patch debt, security lag                     |
| Bot-driven updates              | Fresh versions                     | Bypasses intake unless gated                 |

### Exceptions

Use the waiver process you already have, [[compliance/policy-exception-and-waiver-process]], instead of inventing a second one. What the open-source policy adds is who may approve at each tier, and one rule: the person who approves an exception is not the person who asked for it. The check script enforces that for the register, and the waiver record carries the expiry. For versions that cannot be upgraded, the deferral rules in [[standards/dependency-update-policy]] apply.

### Watching for change

Upstream relicensing, abandonment, a change of maintainer and a new major version should each trigger re-intake. The register owner is a named person, not "the platform team", and runs a yearly review in which every tier 0 line is looked at again. The cheap part is automation: watch release feeds and repository archive notices for the projects at tier 2. The expensive part is deciding what to do when one fires, which is why the policy names who.

### How new dependencies arrive without a human

Bots, base images and transitive packages are the routes people forget. [[patterns/terraform-provider-and-module-supply-chain]] covers providers and modules, [[architecture/software-supply-chain-end-to-end]] puts the whole chain in one view and [[compliance/slsa-build-provenance]] covers provenance. For enforcement at promotion, [[adr/0005-xray-scanning-gates-promotion]] is the existing gate. For choosing a tool because of its licence terms, [[tools/terraform-vs-opentofu]] and [[adr/0031-terraform-or-opentofu]] show licence terms as one input among several; neither draws a legal conclusion and neither should be copied as one. For adopt-or-build questions, see [[build-vs-buy-devops-tools]].

## When a lighter touch is enough

A team of three running a handful of services does not need five parties and a register with sign-off columns. A shared document with the same fields, a named owner and a yearly review does most of the good. The same holds when almost everything you use is tier 0 and you have no self-hosted services: the policy can be one page and a list.

Equally, if your organisation already has an open-source programme run by legal, the platform team's job is to feed it: produce the facts, run the mechanism and ask for the list. Do not build a parallel one. If you want an external benchmark for a written programme, OpenChain (ISO/IEC 5230) is the international standard for open-source compliance programmes, and its requirements include a written policy and, for organisations that contribute upstream, a written contribution policy. Check clause numbers against the specification itself, because the secondary guides I saw disagree with each other.

## Artefacts to adapt

### One-page policy

Keep the rules on one page and the reasons on another. Fill in every angle-bracket value; each is specific to your organisation and the reason is in the text beside it.

```markdown title="open-source-policy.md"
# Open-source software in the platform team

Owner of this policy and the register: <name> (a person, not a team)
Reviewed: <date>. Next review: <date, within 12 months>.

## Why this exists

So that it is quick to say yes to low-risk software, hard to adopt
high-risk software by accident, and clear who finds out when something
changes upstream. Reasons and background: <link to the reasons page>.

## Scope

Covers open-source software we consume, run, fork, contribute to or publish.
Paid licences and open-core subscriptions: see <link to vendor process>.

## Rules

1. Everything we depend on is in the register, with a name, version, SPDX
   identifier, how we use it, who runs it, what data it touches, a named owner
   and a review date. If it is not in the register, it is not approved.
2. Tier 0 (pre-approved list): no review. Tier 1 (not network-facing, no
   privileged access): one platform reviewer. Tier 2 (self-hosted services,
   privileged access, customer data, licences legal has marked for review):
   platform, legal, security and the on-call owner.
3. Bots may bump versions of what is in the register. A new package from a bot
   is intake and goes through the tiers like any other.
4. Licence categories are set by <legal contact>. Engineering applies them by
   SPDX identifier. Unknown or missing licences are not approved.
5. Every released image has a CycloneDX SBOM, kept for <period> and readable by
   <group>.
6. Contributing upstream needs <approver> and a work identity. Nothing
   internal (hostnames, architecture, customer names) goes in public issues or
   pull requests. CLAs and sign-offs are signed by <role>, not by an engineer
   on their own.
7. A fork has an owner, a rebase cadence and an upstream-or-drop date.
8. Exceptions use <link to waiver process>. The approver is never the
   requester.
9. A relicensing, an abandonment notice, a change of maintainer or a new major
   version sends the entry back through intake.

## Who decides

Platform: mechanism, register, tiers 0 and 1. Legal: licence categories and
how they apply. Security: vulnerability posture. On-call owner: operating
burden. Procurement: paid support. Disagreement is decided by <role> within
five working days and recorded.
```

### Intake record

One short record per request, kept next to the register. The first block is the minimum a reviewer needs; the second is for the decision.

```yaml title="intake-record.yaml"
name: <component>
version: <version requested>
spdx: <SPDX identifier, or the word missing>
use: <library | service | base-image | fork | vendored>
who_runs_it: <team or person>
data_touched: <none | internal | customer>
network_exposed: <yes | no>
privileged: <yes | no>
maintainers_and_release_health: <one line, with a link>
alternatives_considered: <at least one, including building it>
owner: <named person>
requester: <named person>
tier_requested: <0 | 1 | 2>
review_by: <YYYY-MM-DD>
decision:
  tier: <0 | 1 | 2 | 3>
  approver: <named person, not the requester>
  signoffs: [<platform | legal | security | oncall>]
  reason: <one or two sentences>
  decided_on: <YYYY-MM-DD>
```

### Register check script

The register is a CSV with these columns: `name`, `version`, `spdx`, `use`, `tier`, `owner`, `requester`, `approver`, `signoffs` (semicolon-separated), `review_by`, and `upstream_by` for forks. The script checks the structure of the register. It does not check licences against any list and it cannot tell whether a declared licence is right; legal does that. Save it as `oss-register-check.py`. It needs Python 3.10 or later and nothing else.

```python title="oss-register-check.py"
#!/usr/bin/env python3
"""oss-register-check.py: validate an open-source register kept as CSV.

Exit 0 clean, 1 findings, 2 usage or input error.
"""
from __future__ import annotations

import argparse
import csv
import sys
from datetime import date
from pathlib import Path

REQUIRED = ["name", "version", "spdx", "use", "tier", "owner", "requester",
            "approver", "signoffs", "review_by"]
USES = {"library", "service", "base-image", "fork", "vendored"}
TIERS = {"0", "1", "2", "3"}
MISSING_LICENCE = {"", "NOASSERTION", "NONE", "UNKNOWN"}


def parse_day(value: str) -> date | None:
    try:
        return date.fromisoformat(value)
    except ValueError:
        return None


def check_row(row: dict[str, str], today: date) -> list[str]:
    problems: list[str] = []
    for col in REQUIRED:
        if not (row.get(col) or "").strip():
            problems.append(f"empty {col}")
    if problems:
        # Do not stack further messages on a row that is already incomplete.
        # A missing licence is still reported by name below.
        if (row.get("spdx") or "").strip().upper() in MISSING_LICENCE:
            problems = [p for p in problems if p != "empty spdx"]
            problems.append("licence missing or unknown")
        return problems

    tier = row["tier"].strip()
    if tier not in TIERS:
        problems.append(f"tier {tier!r} not in 0-3")
    if row["use"].strip() not in USES:
        problems.append(f"use {row['use'].strip()!r} not one of {sorted(USES)}")
    if row["spdx"].strip().upper() in MISSING_LICENCE:
        problems.append("licence missing or unknown")
    if row["approver"].strip() == row["requester"].strip():
        problems.append("approver is the requester")

    signoffs = {s.strip() for s in row["signoffs"].split(";") if s.strip()}
    if tier == "2":
        for need in ("legal", "security"):
            if need not in signoffs:
                problems.append(f"tier 2 needs {need} sign-off")
    if row["use"].strip() == "service" and "oncall" not in signoffs:
        problems.append("self-hosted service needs oncall sign-off")

    due = parse_day(row["review_by"].strip())
    if due is None:
        problems.append("review_by is not YYYY-MM-DD")
    elif due < today:
        problems.append(f"review overdue since {due.isoformat()}")

    if row["use"].strip() == "fork":
        upstream = (row.get("upstream_by") or "").strip()
        up_day = parse_day(upstream) if upstream else None
        if up_day is None:
            problems.append("fork needs upstream_by (YYYY-MM-DD)")
        elif up_day < today:
            problems.append(f"fork upstream deadline passed {up_day.isoformat()}")
    return problems


def main() -> int:
    ap = argparse.ArgumentParser(description="Validate an open-source register (CSV).")
    ap.add_argument("register", type=Path)
    ap.add_argument("--today", help="override today, YYYY-MM-DD (for tests)")
    args = ap.parse_args()

    today = date.today()
    if args.today:
        parsed = parse_day(args.today)
        if parsed is None:
            print(f"error: --today must be YYYY-MM-DD, got {args.today!r}", file=sys.stderr)
            return 2
        today = parsed
    if not args.register.is_file():
        print(f"error: cannot read {args.register}", file=sys.stderr)
        return 2

    with args.register.open(newline="", encoding="utf-8") as fh:
        reader = csv.DictReader(fh)
        missing_cols = [c for c in REQUIRED if c not in (reader.fieldnames or [])]
        if missing_cols:
            print(f"error: register lacks columns: {', '.join(missing_cols)}", file=sys.stderr)
            return 2
        rows = list(reader)

    bad = 0
    for line_no, row in enumerate(rows, start=2):
        label = f"{(row.get('name') or '?').strip()} {(row.get('version') or '').strip()}".strip()
        if (row.get("tier") or "").strip() == "3":
            continue  # declined entries are kept for the record, not checked
        for problem in check_row(row, today):
            print(f"line {line_no} {label}: {problem}")
            bad += 1

    if bad:
        print(f"{bad} finding(s) in {len(rows)} row(s)", file=sys.stderr)
        return 1
    print(f"ok: {len(rows)} row(s) checked as of {today.isoformat()}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
```

### Exercise: build a bad register and watch it fail

The block builds a register in a guarded temporary directory, runs the check, fixes the findings and runs it again. Run it from the directory that holds `oss-register-check.py`. It is wrapped in a subshell so a failure cannot close your terminal, it works in zsh and bash, and the identifiers are placeholders that mean nothing about any licence. The `--today` option pins the date so that the output is the same on any day.

```bash
(
d="$(mktemp -d)" || exit 1
[[ -n "$d" && -d "$d" ]] || { echo "no temp dir" >&2; exit 1; }
cat > "$d/register.csv" <<'CSV'
name,version,spdx,use,tier,owner,requester,approver,signoffs,review_by,upstream_by
yaml-lib,3.2.1,LicenseRef-example-a,library,0,platform,priya,platform-lead,platform,2027-06-01,
cache-proxy,1.8.0,LicenseRef-example-b,service,2,platform,tomas,sec-lead,legal;security;oncall,2027-03-01,
status-ui,0.9.4,,library,1,platform,priya,platform-lead,platform,2027-03-01,
queue-broker,4.0.0,LicenseRef-vendor-custom,service,2,infra,tomas,tomas,legal,2027-02-01,
patched-agent,2.1.7,LicenseRef-example-c,fork,1,infra,mei,platform-lead,platform,2026-11-15,
old-widget,1.0.0,NOASSERTION,library,3,platform,mei,platform-lead,platform,2026-01-01,
CSV
python3 oss-register-check.py --today 2026-12-04 "$d/register.csv"; echo "exit=$?"
grep -v -e status-ui -e queue-broker -e patched-agent "$d/register.csv" > "$d/register.new" && mv "$d/register.new" "$d/register.csv"
python3 oss-register-check.py --today 2026-12-04 "$d/register.csv"; echo "exit=$?"
python3 oss-register-check.py does-not-exist.csv; echo "exit=$?"
rm -rf -- "$d"
)
```

Expected output, in this order. The "finding" count lines go to standard error, so they appear in a terminal but not in a redirected log.

```text
line 4 status-ui 0.9.4: licence missing or unknown
line 5 queue-broker 4.0.0: approver is the requester
line 5 queue-broker 4.0.0: tier 2 needs security sign-off
line 5 queue-broker 4.0.0: self-hosted service needs oncall sign-off
line 6 patched-agent 2.1.7: review overdue since 2026-11-15
line 6 patched-agent 2.1.7: fork needs upstream_by (YYYY-MM-DD)
6 finding(s) in 6 row(s)
exit=1
ok: 3 row(s) checked as of 2026-12-04
exit=0
error: cannot read does-not-exist.csv
exit=2
```

Then think about what the script cannot see: a name that is in the register but under a different spelling than the manifest, a tier chosen too low, a licence field that is present and wrong, and a sign-off that was given by someone who did not look. Add one rule for the failure your team is most likely to have, and decide whether the check belongs in the merge request pipeline, a scheduled job or both.

### Checklist for a tier 2 request

- The distribution model is described in facts: who receives what, in which form.
- The licence is an SPDX identifier, confirmed from the source, not only from metadata.
- Transitive dependencies and base-image packages have been looked at, not only the direct one.
- The component's maintainers, release rhythm and last security fix are noted.
- The on-call owner has agreed to carry it, by name.
- Legal and security have each signed off in the record, not in chat.
- There is an exit: what it would take to replace it.
- The review date is set, and an upstream watch is in place.

## Common mistakes

- Treating "open source" as "free", and ignoring support burden, security lag and abandonment, which are the real costs.
- Assuming a permissive licence on the direct dependency settles the question, without looking at transitive dependencies and base-image packages.
- Trusting the licence field in package metadata without a check.
- Approving in chat, so there is no register and no expiry.
- Letting bots add new packages with no intake.
- Letting forks drift, with nobody upstreaming or retiring them.
- Having engineers sign CLAs or contribute on company time with no policy, and writing a policy that guesses at employer rules instead of asking HR and counsel.
- Leaking internal hostnames, architecture or customer names into upstream issues and pull requests.
- Re-classifying a licence after adoption with no trigger to review what is already in use.
- Leaving the on-call owner out of the approval.
- Publishing the rule before the inventory and register exist.
- Writing a policy so long that nobody reads it, rather than one page of rules and one page of reasons.

## Sources

- ISO/IEC 5230 overview: https://en.wikipedia.org/wiki/ISO/IEC_5230
- OpenChain 2.1 specification: https://github.com/OpenChain-Project/License-Compliance-Specification/blob/master/2.1/en/openchainspec-2.1.md
- CISA, 2025 Minimum Elements for an SBOM (draft): https://www.cisa.gov/sites/default/files/2025-08/2025_CISA_SBOM_Minimum_Elements.pdf
- CISA, request for comment on the draft: https://www.cisa.gov/news-events/alerts/2025/08/22/cisa-requests-public-comment-updated-guidance-software-bill-materials
- EU Cyber Resilience Act, overview (secondary): https://en.wikipedia.org/wiki/Cyber_Resilience_Act
- Regulation (EU) 2024/2847, primary text: check the Official Journal.

## Related

- [[compliance/open-source-license-compliance]]
- [[compliance/sbom-generation-and-storage]]
- [[adr/0039-cyclonedx-as-canonical-sbom-format]]
- [[compliance/policy-exception-and-waiver-process]]
- [[standards/dependency-update-policy]]
- [[devops-vendor-and-licence-management]]
- [[inner-source-platform]]
- [[saying-no-and-managing-the-platform-intake-queue]]
- [[writing-an-ai-assistant-policy-for-a-platform-team]]
- [[build-vs-buy-devops-tools]]
- [[sunsetting-a-platform-you-built]]
- [[tools/terraform-vs-opentofu]]
- [[patterns/automated-dependency-updates]]
- [[architecture/software-supply-chain-end-to-end]]
