---
title: "Setting team norms for code review and merge etiquette"
description: "Choose, measure and enforce code review norms in a platform team: response time, size, blocking comments, ownership, approvals, and how they survive growth."
type: guide
tags:
  - management
  - team-process
  - delivery
  - leadership
created: 2026-12-03
modified: 2026-12-03
draft: false
---

Review norms in a small team usually do not get written down, because they do not need to be. Everybody sits within earshot, everybody knows who understands the network module and who is on leave, and a merge request that has been open for a day gets a nudge in the corridor. The norms work because of shared context, and shared context is the first thing a growing team loses.

This note is the management layer on top of the mechanics. The [[code-review]] standard already says what reviewers check, how large a change should be and how approvals are counted, and [[pull-requests-and-code-review]] teaches the craft. What neither does is say who decides the norms, how you find out whether they are working, what happens when someone ignores them and how they change when the team doubles. Those are management decisions with an owner, and they decay if nobody holds them.

> [!warning] Not legal or HR advice
> Using review data in performance or disciplinary decisions, and handling a breach of policy, are governed by your company policy and local employment law. Involve HR before acting on either; this note covers team process only.

> [!info] Scope and what is not verified
> The team and every number inside the case are invented, put together to show decisions and trade-offs, and nothing in it was measured. Published industry review guidance was not re-checked for this note, so no external figures are quoted. The GitLab fields used by the script (merge request notes, system notes about approvals) are written from memory of the API and need checking against the documentation for your version before the numbers are trusted. The Conventional Comments label set varies between community variants, so use the official site for the list.

## Why a norm that worked at five people stops working at twenty-five

Take the rule "review within a day". At five engineers it is a courtesy: the author knows who to ask and the reviewer knows what the change is for. At twelve it is a promise nobody owns, because three people are on a different time zone and two are on the incident rota. At twenty-five it is a number on a slide, because the people who wrote it have never met half the people it binds.

Three things change with size, and each breaks a different part of the norm. The pool of possible reviewers grows, so the diffusion of responsibility grows with it: everyone assumes somebody else will pick it up. The context gap widens, so reviews either take far longer or become shallow. And the founders' norms stop being inherited by osmosis. New people read the written norm, take it literally and discover that the literal version and the practised version differ.

So the work is to write down what you really do, pick the few things worth measuring, decide which are enforced by tooling and which are agreed, and plan to revisit them.

## A platform team of eleven that rewrote its norms twice

The team below is invented. It owned shared Terraform modules, the cluster add-ons and the CI templates for a few dozen product teams, started with five engineers and reached eleven over eighteen months.

### The first draft: a copy of the standard

The new engineering manager's first move was sensible and slightly wrong. She took the review standard, pasted its main rules into a team page titled "Review norms" and asked the team to agree. They did, in about ten minutes, because nobody disagrees with "keep changes small".

Two months later the page had drifted from the standard in three places, because someone had updated one and not the other. The lesson was that a norms document which restates the standard has two sources of truth and will soon contradict itself. The second draft kept only what the standard did not say: who owns each norm, what event is measured, what the exceptions are. Everything else became a link.

### Decision 1: counting a response, not an approval

The team charter promised "first review within one business day". The inner-source page promised a first response in one working day and a first full review in three. The two documents used different words for the same promise, review in one and response in the other, and nobody had defined either or measured them.

When the manager tried to measure it, three people gave three definitions: the first comment, the first approval, and the moment the merge request left the "waiting for review" state. They produce different numbers. A first comment can be a drive-by remark. A first approval says nothing about whether the change was looked at carefully. Merge time includes the author's own delays.

The team defined three events and gave them different jobs.

- **First human response**: the earliest comment or approval from someone other than the author who is not a bot. This is the one with a target, because it answers the author's question "has anyone seen this?".
- **First approval**: tracked, but with no target. A target here teaches people to approve quickly.
- **Merge**: tracked as context, because it contains the author's own time.

The trade-off was explicit. A tight first-response target invites a quick "looks fine" from a reviewer who has not read the change. A loose one leaves authors stalled and context-switching. They chose to set the target on the response and to protect the quality of the review through the size rule and the two-person rule below, not through the clock.

### Decision 2: sorting norms, rules and guidelines

The manager sorted every item into one of three bins. A **rule** is enforced by the platform: protected branches, required approvals, code owners, a pipeline that must pass. A **norm** is agreed and reviewed by the team, with a measurement. A **guideline** is advice. Only rules can be relied on, and every rule invites bypass pressure when it gets in the way of a real deadline, so each one needs a break-glass path. Norms drift when nobody looks at them.

Their first list had fourteen items. After sorting, six survived: a response norm, a size rule with a soft limit and a split request, labelled comments, ownership of risky paths, the two-person rule for a few paths, and a review-load norm. The other eight were guidelines already in the standard, and they stayed there.

### Decision 3: should the size limit fail the build?

The standard sets a size figure. The team asked whether it should be a pipeline failure. A hard limit gives a clear, impersonal answer and pushes people to split, but it also produces awkward splits, such as a module change cut in half with a broken intermediate state, and it hits generated lockfiles and vendored files unless you maintain an exclusion list. A soft limit needs reviewer judgement, which is awkward for the new engineer who does not want to be the one to say "too big".

They chose a soft limit with a mandatory split request: past the figure, the reviewer's first comment is a request to split or a one-line reason why it cannot be, from the author, and neither side treats that as a rebuke. A pipeline job posts a note when the figure is passed but never fails the build. Large mechanical changes use a documented label and a second reviewer who reads the generator and a sample, not every line.

### Decision 4: owners on every path, or a shared pool

The cluster add-ons directory had a single code owner, who also happened to be the person who understood it. Reviews of that path waited for him. When he took two weeks of leave, the path stalled, and an admin merged something around the rule, which is the bus-factor and bypass problem in one incident. [[delegation-and-ownership]] describes the same bottleneck for production access.

The options were owners for every path or a team-wide pool with owners only where the risk justifies them. Owners everywhere create bottlenecks and a quiet hierarchy. A pool alone means nobody is accountable for the sharp corners. The team went with a pool for ordinary paths and named owner groups, never single individuals, for IAM, networking, data stores and pipeline definitions. Each group had at least three members, so leave never stopped work. The syntax is in [[pull-requests-and-code-review]].

### Decision 5: a second approver, and a way around it at 3 a.m.

For those risky paths, two approvals were required, one from the owner group. That matches the intent of [[separation-of-duties-in-deployments]] and the approval counts in [[branching-and-merge-standard]], and this note does not restate them.

What the team added was the part most teams skip: an emergency path. Without one, the rule fails the first time an incident needs a firewall change at three in the morning, and an administrator uses their rights to push through. Over time the rule is bypassed in practice and followed in theory. The break-glass path was short: the on-call engineer may merge with a single approval from another on-call engineer, the merge request is labelled, and a post-merge review by the owner group happens within two working days. Every use is listed in the weekly operations review, and the manager reads the list.

### Decision 6: what a reviewer of an infra change must see

Application diffs and infrastructure diffs are not reviewed the same way. A Terraform change reads as a few lines of configuration, while the real effect is in the plan: what will be created, changed, replaced or destroyed. The team made the plan, or a Helm diff for chart changes, the review artifact. The pipeline posts it to the merge request, and a reviewer approves the plan as well as the code.

Three details came out of this. A plan goes stale: if the target branch or the real infrastructure moves between review and apply, the approved plan is no longer the one that runs, so the pipeline re-plans at apply time and fails the job if the result differs from the posted one. Apply happens after merge, from the pipeline only, so the merge request shows what was reviewed and the default branch matches what is deployed; the cost is a window where main is ahead of reality, which the drift check covers. And any plan with a destroy or replace action needs a reviewer from the owner group and a one-line reason in the description, whatever path it touches. The trade-off is slower review of infra changes, accepted because a bad apply costs far more than a day. See [[reading-a-terraform-plan-like-a-reviewer]] and [[infrastructure-delivery-terraform-pipelines-and-drift]].

### Decision 7: does a committer count as a reviewer?

Authors cannot approve their own change; that was never in dispute. The argument was whether someone who pushed a commit to the branch counts as a reviewer. In an eleven-person team, excluding committers shrank the pool for some paths to two people. They decided that a committer who only fixed a typo or applied a suggestion could approve, while one who changed logic could not, and that the reviewer states which in the approval comment. That is a judgement call, and they accepted that, because the stricter version would have created a bypass.

New engineers were allowed to approve ordinary paths after their first month, with a mentor named as a second reader for the first few. Never letting them approve wastes their attention and tells them they are not trusted. Letting them approve in week one tells the rest of the team that approval is a formality. [[onboarding-engineers]] and [[mentoring-and-coaching-engineers]] cover how to bring someone in.

### Decision 8: percentiles, business hours, no names

The manager wanted p50 and p90 of first human response and of time to merge, in business hours, per team and per week, with the count of merge requests nobody had touched. Not averages: a few stale merge requests drag a mean up and hide the typical experience, and the p90 shows how bad the tail is. Not per person: the moment a reviewer's name is next to a number, the number becomes something to manage, and people start approving to stop the clock. This is Goodhart's law, and [[dora-metrics]] covers the same trap for delivery measures.

Business hours matter because a merge request opened on Friday afternoon is not "three days" late on Monday morning, and a norm that counts weekends teaches nobody anything. Time zones add another wrinkle; [[platform-team-across-time-zones]] has the overlap arithmetic.

One more guard against gaming: a monthly sample of merged changes to risky paths, read by the manager and one senior, looking for approvals that did not engage with the change. Defects found go to the pool, not to a person.

### Decision 9: keeping bots out of the response number

A linter or a plan-posting job comments on every merge request, and an AI reviewer can comment on most. If either counts as a human response, the first-response number improves and the real wait stays the same. The team excluded bots from the measurement by username and treated assistant comments as advisory, never as an approval, in line with [[ai-code-review-bots]] and [[independent-review-agents]]. They also published the count of merge requests that had bot comments and no human comment, so the exclusion was visible.

### Decision 10: how a norm gets changed or retired

Every norm had a named owner and a review date. A change was proposed in the norms doc's own merge request, tried for six weeks, and then kept or dropped by the team at the retrospective. The timeboxes borrowed from [[rfc-and-design-review-process]]: a window for comment, an owner who decides, and an end date for silence. Norms that nobody had needed in two quarters were deleted, because a long list that nobody reads is worse than a short one.

### What went wrong

Three things, and each cost something.

The first target was too tight. The team set first response at four working hours, hit it within a month, and the manager felt pleased. A sampled review a month later found several approvals on a networking change with nothing in the comments to show anyone had read the plan. The speed had come from people clicking approve to keep the number green. The fix was to relax the target to one working day, add the sampling, and say plainly to the team that a slow honest review beats a fast empty one.

The numbers went into a performance conversation. A manager from another team asked for per-person latency in a calibration meeting, and a slide appeared with names on it. Reviewers started cherry-picking small merge requests. The team stopped publishing anything below team level, and the manager had to explain, and apologise for, the earlier slip. See [[performance-feedback]] for what a review input should be.

An administrator bypassed protection quietly. Under deadline, a senior engineer with admin rights merged a change to a pipeline definition without the second approval, said nothing, and was found a week later through the audit log. The conversation was awkward: he had acted to help, the rule had no fast path at that hour, and the break-glass route was newly written and not widely known. The outcome was not a punishment but a change: admin merges on protected branches raise an alert in the team channel, and the break-glass path was walked through at the next team meeting. [[managing-conflict]] helps if the conversation turns sharp.

## Enforcement is a ladder with a cost on every rung

You can move a norm up four rungs, and each has a price.

| Rung                   | What it is                        | Cost                                                      |
| ---------------------- | --------------------------------- | --------------------------------------------------------- |
| Written norm           | An agreed line in the norms doc   | Cheap; drifts unless someone looks                        |
| Visible check          | A pipeline note or weekly report  | Some noise; people learn to ignore a constant nag         |
| Platform rule          | Protected branch, required owners | Bypass pressure; needs a break-glass path                 |
| Escalation to a person | The manager has a conversation    | Time and trust; do not use it for something a rule can do |

Start at the lowest rung that works and move up only on evidence, such as repeated misses, never because one incident was annoying. A platform rule you cannot explain in a sentence will be bypassed.

## Keeping the norms alive as the team grows

When a new engineer joins, give them the one-page norms doc and a pairing session on their first review, not a link to the standard. The mentoring habit of labelling comments, so the author can tell a request from a thought, is cheaper to teach by example than by document. The label vocabulary is a small inconsistency in the vault: [[code-review]] uses `nit:`, `question:` and `blocking:`, while [[pull-requests-and-code-review]] teaches a longer list. For this team, the standard's three are canonical, with the Conventional Comments idea that an unlabelled comment is non-blocking by default, said once in the norms doc.

When a senior reviewer becomes the bottleneck, do not tell them to work faster. Look at why: is the path theirs alone, is the change too large, are they the only person who can judge it? Then widen the owner group, pair someone on the next few reviews, or split the path. [[bus-factor-and-knowledge-transfer]] covers deliberate spreading of knowledge.

Treat review as capacity. If review is invisible work, the people who do the most get the least planned time for their own tasks. Count it in planning, and choose rotation or volunteering knowingly: rotation spreads load and skill but gives less ownership, volunteering gives depth but burns out the generous few. A health check item in [[team-health-checks]] can show whether people feel the load is fair.

## When not to add a norm

Skip a new norm when the problem is one person's behaviour. A norm for one person is a rule everyone resents, and the right tool is a conversation. Skip it when you cannot say what event you would measure or what you would do with the number. Skip it when a platform rule already does the job, and when the team is small enough that talking is cheaper than writing. And hold back if the real problem is that the team is overloaded: slow reviews are often a symptom of too much work in progress, not of missing norms.

## The norms document

One page. It links to the standard for mechanics and states only what the team decided, who owns it and how it is measured.

```markdown title="review-and-merge-norms.md"
# Review and merge norms: <team>

Owner: <name or role> Review date: <date> Version: <n>
Mechanics (checks, size figure, labels, approval counts): see the review
standard and the branching standard. This page does not repeat them.

## Scope

Applies to merge requests in <list of repositories>. Does not apply to
<generated or vendored paths, listed>.

## Events we measure (business hours, team time zone, holidays excluded)

- First human response: earliest comment or approval from a non-author who
  is not a bot.
- First approval: tracked, no target.
- Merge: tracked, no target.
  Measured by <script or report>, reported at team level only, weekly.
  Never used in an individual performance conversation.

## Norms

| #   | Norm                                            | Event                | Target                       | Owner  | Review |
| --- | ----------------------------------------------- | -------------------- | ---------------------------- | ------ | ------ |
| 1   | First response                                  | first human response | p90 within <n> working hours | <role> | <date> |
| 2   | Size: soft limit, split request first           | n/a                  | per standard                 | <role> | <date> |
| 3   | Unlabelled comments are non-blocking            | n/a                  | n/a                          | <role> | <date> |
| 4   | Risky paths: owner group plus a second approver | n/a                  | <paths>                      | <role> | <date> |
| 5   | Review time is planned capacity                 | n/a                  | <hours per week>             | <role> | <date> |

## Who may approve

Not the author. A committer who changed logic is not a reviewer. A new
engineer approves ordinary paths after <period>, with <role> as second reader
for the first <n> approvals.

## Exceptions

Who may grant one: <role>. Where it is recorded: <place>. Expires after: <n days>.

## Emergency path

<Who may merge, with how many approvals, label to apply, post-merge review
owner and deadline.> Every use is listed in the weekly operations review.

## Bots and assistants

Comments from bots and assistants are advisory. They never count as a response
or an approval. Bot usernames: <list>.

## Change log

| Date | Change | Why | Trial ends |
| ---- | ------ | --- | ---------- |
```

## A script that measures review latency

The script reads a JSON export of merge requests with their notes, or fetches them from GitLab with a read-only token from the environment. It computes first human response and time to merge in business hours, per ISO week of creation, using only the standard library. It excludes drafts and counts them, and it reports merge requests with only bot comments and those still waiting, so the numbers do not flatter. It treats a system note beginning "approved this merge request" or "requested changes" as a response event; check that wording and the notes fields against your GitLab version's documentation, because the merge request API documents creation and merge times but the merge request API documentation was not confirmed to expose a first-review timestamp, so the response is derived from notes.

```python title="review_latency.py"
#!/usr/bin/env python3
"""Review latency in business hours from merge request data.

Reads a JSON export (--input) or fetches from GitLab (--project, needs
GITLAB_URL and a read_api GITLAB_TOKEN in the environment). Prints p50 and
p90 for first human response and for time to merge, per ISO week of creation.
"""
from __future__ import annotations

import argparse
import json
import logging
import math
import os
import sys
import urllib.request
from collections import defaultdict
from datetime import date, datetime, time, timedelta
from urllib.parse import quote
from zoneinfo import ZoneInfo

log = logging.getLogger("review_latency")
DAY_START, DAY_END = time(9, 0), time(17, 0)
# System-note wording varies by GitLab version; check it against yours.
SYSTEM_RESPONSES = ("approved this merge request", "requested changes")


def parse_ts(value: str, tz: ZoneInfo) -> datetime:
    return datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone(tz)


def business_hours(start: datetime, end: datetime, holidays: set[date]) -> float:
    """Hours between start and end inside Mon-Fri 09:00-17:00, minus holidays."""
    if end <= start:
        return 0.0
    total = 0.0
    day = start.date()
    while day <= end.date():
        if day.weekday() < 5 and day not in holidays:
            open_ = datetime.combine(day, DAY_START, tzinfo=start.tzinfo)
            close = datetime.combine(day, DAY_END, tzinfo=start.tzinfo)
            lo, hi = max(open_, start), min(close, end)
            if hi > lo:
                total += (hi - lo).total_seconds() / 3600
        day += timedelta(days=1)
    return total


def percentile(values: list[float], pct: int) -> float | None:
    if not values:
        return None
    ordered = sorted(values)
    rank = max(1, math.ceil(pct / 100 * len(ordered)))
    return ordered[rank - 1]


def is_bot(user: dict, bot_names: set[str]) -> bool:
    """The --bots list is the reliable check; the rest is a heuristic."""
    name = user.get("username", "")
    return bool(user.get("bot")) or name in bot_names or "_bot" in name


def first_human_response(mr: dict, bot_names: set[str], tz: ZoneInfo) -> datetime | None:
    """Earliest comment or approval by a human who is not the author."""
    author = mr["author"]["username"]
    best: datetime | None = None
    for note in mr.get("notes", []):
        user = note["author"]
        if user["username"] == author or is_bot(user, bot_names):
            continue
        body = note.get("body", "")
        if note.get("system") and not body.startswith(SYSTEM_RESPONSES):
            continue
        ts = parse_ts(note["created_at"], tz)
        if best is None or ts < best:
            best = ts
    return best


def summarise(mrs: list[dict], tz: ZoneInfo, holidays: set[date], bot_names: set[str]) -> dict:
    weeks: dict[str, dict] = defaultdict(
        lambda: {"n": 0, "resp": [], "merge": [], "waiting": 0, "drafts": 0, "bot_only": 0}
    )
    for mr in mrs:
        created = parse_ts(mr["created_at"], tz)
        iso = created.isocalendar()
        row = weeks[f"{iso.year}-W{iso.week:02d}"]
        if mr.get("draft"):
            row["drafts"] += 1
            continue
        row["n"] += 1
        resp = first_human_response(mr, bot_names, tz)
        if resp is None:
            if any(is_bot(n["author"], bot_names) for n in mr.get("notes", [])):
                row["bot_only"] += 1
            if not mr.get("merged_at"):
                row["waiting"] += 1
        else:
            row["resp"].append(business_hours(created, resp, holidays))
        if mr.get("merged_at"):
            row["merge"].append(
                business_hours(created, parse_ts(mr["merged_at"], tz), holidays)
            )
    return dict(sorted(weeks.items()))


def fmt(value: float | None) -> str:
    return "-" if value is None else f"{value:.1f}"


def render(summary: dict) -> str:
    head = "week      mrs  resp_p50  resp_p90  merge_p50  merge_p90  waiting  drafts  bot_only"
    lines = [head]
    for week, r in summary.items():
        lines.append(
            f"{week}  {r['n']:>3}  {fmt(percentile(r['resp'], 50)):>8}  "
            f"{fmt(percentile(r['resp'], 90)):>8}  {fmt(percentile(r['merge'], 50)):>9}  "
            f"{fmt(percentile(r['merge'], 90)):>9}  {r['waiting']:>7}  "
            f"{r['drafts']:>6}  {r['bot_only']:>8}"
        )
    return "\n".join(lines)


def fetch(path: str, base: str, token: str) -> list:
    out, page = [], "1"
    while page:
        req = urllib.request.Request(
            f"{base}/api/v4{path}{'&' if '?' in path else '?'}per_page=100&page={page}",
            headers={"PRIVATE-TOKEN": token},
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            out.extend(json.load(resp))
            page = resp.headers.get("X-Next-Page", "")
    return out


def load_from_gitlab(project: str, since: str) -> list[dict]:
    base = os.environ.get("GITLAB_URL", "").rstrip("/")
    token = os.environ.get("GITLAB_TOKEN", "")
    if not base or not token:
        raise SystemExit("GITLAB_URL and GITLAB_TOKEN (read_api) must be set")
    if not base.startswith("https://"):
        raise SystemExit("GITLAB_URL must start with https:// (the token is sent in a header)")
    if not project.isascii() or not project.isdigit():
        raise SystemExit(f"--project must be the numeric project id, got {project!r}")
    pid = quote(project, safe="")
    mrs = fetch(f"/projects/{pid}/merge_requests?state=all&created_after={quote(since)}", base, token)
    for mr in mrs:
        mr["notes"] = fetch(f"/projects/{pid}/merge_requests/{mr['iid']}/notes", base, token)
    return mrs


def main(argv: list[str]) -> int:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--input", help="JSON export of merge requests with notes")
    p.add_argument("--project", help="numeric project id, instead of --input")
    p.add_argument("--since", help="ISO date or datetime, with --project")
    p.add_argument("--tz", required=True, help="team time zone, e.g. Europe/Berlin")
    p.add_argument("--holidays", default="", help="comma-separated YYYY-MM-DD")
    p.add_argument("--bots", default="", help="comma-separated bot usernames")
    args = p.parse_args(argv)
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    tz = ZoneInfo(args.tz)
    holidays = {date.fromisoformat(d) for d in args.holidays.split(",") if d}
    bots = {b for b in args.bots.split(",") if b}
    if args.input:
        with open(args.input, encoding="utf-8") as fh:
            mrs = json.load(fh)
    elif args.project and args.since:
        try:
            since = datetime.fromisoformat(args.since).isoformat()
        except ValueError:
            raise SystemExit(f"--since is not an ISO date or datetime: {args.since!r}")
        mrs = load_from_gitlab(args.project, since)
    else:
        raise SystemExit("give --input, or --project with --since")
    log.info("loaded %d merge requests", len(mrs))
    print(render(summarise(mrs, tz, holidays, bots)))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
```

Try it first on a fixture that contains each trap: a self-reply by the author, a bot-only merge request, a Friday-afternoon merge request that crosses a weekend, a draft and one still waiting.

```json title="fixture.json"
[
  {
    "iid": 1,
    "created_at": "2026-11-02T08:00:00Z",
    "merged_at": "2026-11-02T14:00:00Z",
    "draft": false,
    "author": { "username": "ana" },
    "notes": [
      {
        "author": { "username": "ana" },
        "system": false,
        "created_at": "2026-11-02T08:30:00Z",
        "body": "self reply"
      },
      {
        "author": { "username": "ben" },
        "system": false,
        "created_at": "2026-11-02T09:30:00Z",
        "body": "blocking: ..."
      }
    ]
  },
  {
    "iid": 2,
    "created_at": "2026-11-06T15:00:00Z",
    "merged_at": "2026-11-10T10:00:00Z",
    "draft": false,
    "author": { "username": "ana" },
    "notes": [
      {
        "author": { "username": "lint_bot", "bot": true },
        "system": false,
        "created_at": "2026-11-06T15:01:00Z",
        "body": "plan"
      },
      {
        "author": { "username": "cai" },
        "system": true,
        "created_at": "2026-11-10T08:30:00Z",
        "body": "approved this merge request"
      }
    ]
  },
  {
    "iid": 3,
    "created_at": "2026-11-03T10:00:00Z",
    "merged_at": null,
    "draft": false,
    "author": { "username": "dev" },
    "notes": [
      {
        "author": { "username": "lint_bot", "bot": true },
        "system": false,
        "created_at": "2026-11-03T10:01:00Z",
        "body": "plan"
      }
    ]
  },
  {
    "iid": 4,
    "created_at": "2026-11-04T10:00:00Z",
    "merged_at": null,
    "draft": true,
    "author": { "username": "dev" },
    "notes": []
  },
  {
    "iid": 5,
    "created_at": "2026-11-04T10:00:00Z",
    "merged_at": "2026-11-05T10:00:00Z",
    "draft": false,
    "author": { "username": "ben" },
    "notes": [
      {
        "author": { "username": "ana" },
        "system": false,
        "created_at": "2026-11-04T12:00:00Z",
        "body": "question: ..."
      }
    ]
  }
]
```

```bash title="run-the-fixture.sh"
python3 review_latency.py --input fixture.json --tz Europe/Berlin --bots lint_bot
```

Expected output:

```text
INFO loaded 5 merge requests
week      mrs  resp_p50  resp_p90  merge_p50  merge_p90  waiting  drafts  bot_only
2026-W45    4       2.0       9.5        8.0       11.0        1       1         1
```

Check the arithmetic by hand once. Merge request 1 was opened at 09:00 Berlin time and first answered at 10:30, so 1.5 hours; the author's own earlier reply is ignored. Merge request 2 was opened Friday 16:00, one hour left that day, a full Monday of eight, and half an hour on Tuesday morning, so 9.5; the bot comment is ignored and the approval counts. Merge request 5 waited two hours. The three response values are 1.5, 9.5 and 2.0, giving a median of 2.0 and a p90 of 9.5. With so few merge requests the p90 is simply the maximum, so do not read a percentile from fewer than about twenty items.

To run it for real, export `GITLAB_URL` and a `GITLAB_TOKEN` with the `read_api` scope from your secret store, never on the command line or in a file in the repository, and pass `--project` and `--since`. A missing variable stops the script with a message, so it never falls back to something unintended, and a `GITLAB_URL` that does not start with `https://`, or a `--project` that is not a plain number, stops it before any request is sent. The export is personal data: it names who commented, when and how often. Keep it only as long as you need it and delete it after use, publish team-level numbers only, and check with HR, your data protection contact or the works council before you collect per-person activity, because that may need their sign-off even when only team figures are shown afterwards.

Bot detection is a heuristic. The `--bots` list is the primary mechanism; the `bot` field and the `_bot` substring check are a fallback, and project or group access-token bot usernames can carry a suffix after `_bot`, so check the username formats on your GitLab version and list every bot explicitly. Likewise the system-note prefixes are an assumption, so a reviewer who only requests changes is counted correctly only if your version writes that wording.

Two cases the script does not handle, which you should decide on before relying on it: a reviewer comment made on an earlier version of the change counts as a response here, though some teams would want the clock to restart on a force-push, and the day boundary uses the one team time zone, so a team spread across several needs the overlap rules from the time-zones note.

## Checklist for the first month

```text title="norms-rollout-checklist.txt"
Week 1  Sort every existing rule into rule, norm or guideline. Delete the
        guidelines that only repeat the standard and link to it instead.
Week 1  Define the three events (first response, first approval, merge) in
        one sentence each. Pick one with a target.
Week 2  Run the script on the last quarter. Share team-level p50 and p90 with
        the team before anyone sets a target.
Week 2  Name owner groups (three or more people) for the risky paths. Write
        the emergency path and walk through it live.
Week 3  Exclude bots from the numbers by username. Publish the bot-only count.
Week 3  Agree the sampling: one manager and one senior read a handful of
        merged risky changes a month. Findings go to the pool.
Week 4  Put a review date and an owner on every norm. Hold the first review
        in the retrospective. Delete anything nobody used.
```

## Mistakes that kept recurring

- Pasting the review standard into the norms page, so two documents drift apart.
- Measuring the first comment when you meant the first approval, or the reverse, and not defining either.
- Reporting averages, so a few stale merge requests dominate the number.
- Using latency in a performance conversation, which makes people choose easy merge requests.
- Setting a response target so tight that people approve to meet it.
- Requiring two approvals on risky paths with no break-glass route, so the rule is bypassed with admin rights.
- Letting administrators bypass protection quietly, with no alert and no list.
- Counting bot or assistant comments as human review.
- Resetting approvals on every push without agreeing what counts as a trivial one, which churns reviewers.
- Never letting new engineers approve, or letting them approve in their first week.
- Letting the list grow until nobody reads it, instead of cutting norms nobody has used.

## Sources

- [[code-review]], [[pull-requests-and-code-review]] and [[branching-and-merge-standard]] in this vault, for the mechanics this note links to and does not repeat.
- Conventional Comments, conventionalcomments.org, for the comment-label idea and the blocking and non-blocking decorations.
- GitLab documentation for the merge requests, notes and approvals APIs, which should be read for your version before the script is trusted.

## Related

- [[team-charter]]
- [[inner-source-platform]]
- [[rfc-and-design-review-process]]
- [[platform-team-across-time-zones]]
- [[dora-metrics]]
- [[flow-metrics-and-forecasting]]
- [[rolling-out-ai-tools-in-a-team]]
- [[ai-code-review-bots]]
- [[independent-review-agents]]
- [[team-health-checks]]
- [[managing-conflict]]
- [[delegation-and-ownership]]
- [[onboarding-engineers]]
- [[mentoring-and-coaching-engineers]]
- [[separation-of-duties-in-deployments]]
- [[psychological-safety-in-platform-teams]]
