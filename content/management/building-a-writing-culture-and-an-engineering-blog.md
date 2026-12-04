---
title: "Building a writing culture and an engineering blog in a platform team"
description: "Grow design docs, weekly notes and an internal or public blog in a platform team, review posts without a bottleneck, stop leaks and bring quiet engineers in."
type: guide
tags:
  - management
  - leadership
  - team-process
  - security
created: 2026-12-04
modified: 2026-12-04
draft: false
---

A product engineer asks in the team channel why the platform moved its ingress traffic to a different controller last spring. Everyone who was in the room has an opinion, and nobody has the reasons. The lead scrolls back through chat for forty minutes, finds a thread with the right argument in the middle of it, half of it in a language of shorthand only the participants understood, and pastes a link that will be buried again by the end of the week. Meanwhile, in the same team, a post about a hard-won debugging session has been sitting in review for six weeks. Nobody objected to it. Nobody read it either.

Those two scenes are the same problem seen from either end. The team does a lot of careful thinking, and almost none of it survives in a form another person can find, read and trust. A writing culture is how you change that, and it is mostly a matter of habits, defaults and removing friction, not of mandates. This note is about the sustained channel: weekly notes, an internal blog, perhaps a public one, how posts get reviewed, how you stop them leaking secrets or customer data, and how you make room for the engineers who do not volunteer. The mechanics of design documents are in [[rfc-and-design-review-process]], and I will not reprint them. The ownership of runbooks and reference docs is in [[docs-ownership-and-documentation-culture]].

> [!info] Scope and what is not verified
> This is a practice guide, not a study. The team and the numbers of weeks in the case are invented and assembled from patterns, and nothing in them was measured. I did not re-check the sources listed at the end against the originals while writing, and the Amazon and Google design-doc descriptions are second-hand. The scanning behaviour of GitHub and gitleaks changes between releases and plans, so check their current documentation before you copy anything. The script was run on a small invented sample, not on a real corpus. It catches shapes, not meaning, and it is a second line of defence behind a human who reads the post.

## Why written reasoning pays for a platform team, and what it costs

A platform team has an unusual audience. Its consumers are other engineers who cannot walk over and ask, its on-call rota hands work between people who may never overlap, and its decisions (a controller, a base image, a retention period) outlive the people who made them. Writing is how those decisions travel across time zones and across handovers. [[platform-team-across-time-zones]] makes the async case properly, and [[team-rituals-and-meeting-cadence]] covers the written stand-up, so I will take it as given here.

It is also not free. Writing a decent post takes a working day or two for someone who writes rarely, and reading and reviewing it takes more people some hours. If the time is not planned for, it comes out of evenings or out of the migration, and the first quarter with an incident in it ends the habit. Amazon's practice of opening senior meetings with a written narrative memo, which everyone reads in silence, is often cited as the strong form of this idea. As reported by CNBC from Jeff Bezos's own accounts, the reading takes a good twenty to thirty minutes and the memo is preferred to slides; the figures vary between tellings, so check the originals before quoting them. For a platform team the lesson is smaller and more useful: if the reasoning has to be written to be discussed, the discussion starts from the same facts.

## A team of nine, a lost decision and a post that waited six weeks

The team in this case is invented. Nine engineers run the shared platform for about thirty product engineers, split across two time zones. The lead, whom I will call the manager, had inherited a team that was good and silent. Decisions lived in chat, in meetings and in two people's heads. The manager's first attempt at change was a decree, and what follows is the long way round to something that worked.

### Decision 1: what is the floor, and is it a quota

The manager's first move, at a team meeting, was to announce that everyone would publish one internal post a month. It was well meant and it failed in the way such moves usually do. In the first month four posts appeared, two of them good. In the second, seven did, and three were titled things like "Update on cluster things". A post written to meet a number reads like it, and it teaches readers that the blog is not worth opening.

The choice is between a mandate, an open invitation and something in between. A pure mandate produces performative writing. A pure invitation produces two prolific writers and seven people who say they would love to but are busy, which is true and also the problem. What worked, after the quota was dropped, was a small floor that attaches to work the team does anyway:

- The team publishes one weekly note, written by a rotating author, so each engineer writes a short piece a few times a year with a template to lean on.
- Any decision that changes how consumers use the platform leaves a written paragraph, wherever the decision is made.
- Posts are invited, topics come from real questions, and nobody is judged by how many they produce.

The floor is about the team's output, not about each person's headcount. I would change it if the team was very small, where a weekly note for three people is theatre, or very large, where a rotation is too sparse to build any habit.

### Decision 2: the weekly note, for whom and in what shape

The first weekly note was written by the manager and read by the manager. It went to leadership, it was tidy and it said everything was progressing. The rest of the team did not read it, and consumers never saw it. Four weeks in, nobody had mentioned it in any meeting. This is the pitfall of the note that the manager writes and only the manager reads, and the cure is to change who writes it and who it is for.

The options were three. The manager keeps writing it and gets consistency, but also keeps the writing skill in one head. A rotating author spreads both the load and the practice, at the cost of uneven quality in the first rounds. A shared document everyone edits spreads the effort and tends to turn into a list of things no one owns. They chose rotation with a fixed template and a named backup, and they pointed it at the consumers and the wider engineering group, not at leadership. Leadership can read it too. [[managing-up-and-your-manager]] covers the short written update you send your own manager, which is a different document with a different reader.

The content rule matters more than the format. A weekly note contains facts and asks: what shipped, what was decided and why in one line, what is at risk, and what the team needs from readers. It leaves out status theatre, such as "continued work on" anything. Archive every note in one searchable place, because a note you cannot find in six months is chat with better formatting. The template is further down.

### Decision 3: reasoning below the threshold

[[rfc-and-design-review-process]] says when a change needs a design document. The cultural question is about everything beneath that line. The ingress decision was beneath it when it was made: a small team, a reversible change, no RFC. The reasons existed for a week and then did not.

The fix was cheap. In the merge request or ticket that makes any consumer-visible change, the description carries a "why" paragraph with the main alternative that was rejected. It is two or three sentences, searchable where the change itself is searchable, and it is what the lead would have wanted to paste into the channel. Where a decision deserves more than a paragraph, [[decision-journal-and-post-decision-reviews]] is the next step up. Google's practice of writing a design document before coding to record the approach and the trade-offs, and doing so especially when the answer is unclear or contested, is described in a secondary summary I could not trace to the primary article, so treat it as an illustration and not as a citation.

### Decision 4: time, or the first thing to go

Nothing about this survives without capacity. The manager had a fixed half-day each fortnight protected for whoever was the weekly note author or had a post in flight, and put it on the plan next to the roadmap work. When a quarter got crowded, the writing time was a visible line to be traded off consciously and not a silent casualty. [[capacity-decisions-hire-contract-or-automate]] and [[planning-and-prioritization]] are where that line belongs. If it is not on the plan, the team is choosing not to write, and it should say so.

### Decision 5: an internal blog first, a public one later, or both

An internal blog is where I would start almost every time. The audience is forgiving, the review is lighter, mistakes are cheap and the people most likely to benefit, your own consumers and new joiners, are already there. A public blog adds a review gate (security, legal and communications, according to your company's policy), a claims problem (things you say in public become things you are held to), a reputational cost when a post ages badly, and a permanent record. Its benefits are real, mainly hiring and credibility, and they are why some teams want it.

The team ran internal only for the first two quarters, and decided on one public post as a separate, explicit step with its own sign-off. The channel-level rules they settled on for public writing are these, and the single-talk review is in [[sponsoring-talks-and-external-speaking]]:

- Named authors, with their employer's approval for each post. Pseudonymous posts raise their own policy questions; settle them with legal before allowing one.
- A public post never describes an internal incident before the internal review has finished, and never speculates about an open one.
- Nothing about a live, unpatched weakness, and nothing that helps an attacker map your estate.
- A named owner for the public channel, who is not the only reviewer.
- A plan for comments and corrections, because a public post draws replies.

> [!warning] Not legal or HR advice
> Whether an employee may publish under their own name, who owns the work, what a contract says about outside writing and how customer data may be handled are questions for your legal, privacy and HR teams, and they differ by country and contract. Do not promise an engineer that a post will count in their review or that it is safe to publish until the people responsible for those questions have said so.

### Decision 6: who reviews, how fast and with what authority

This is where the six-week post came from. The team had one senior engineer, trusted and busy, as the only reviewer. A post went into his queue and waited behind incidents and migrations. He never refused anything. The author, a mid-level engineer, was too polite to chase and read the silence as a verdict. After six weeks she pulled the post back, and she wrote nothing for the next two quarters.

The structure that replaced it has four parts. The author owns the post and its claims. One peer checks technical accuracy and one person who knows the audience reads for clarity; neither has to be senior. For anything leaving the building, security (and legal or communications where policy asks) reviews as well. And the turnaround is agreed before drafting, not on the day before publication: two working days for the peer read, with a named backup if the first reviewer has not replied. Silence does not mean consent, so the backup is a nudge for the author, not a licence to publish unreviewed. Reviewers come from a pool of three or four, taken in turn, so no single person is the gate. A bottleneck reviewer quietly becomes the gatekeeping the blog was meant to replace.

Comment threads on drafts follow the same norms as code review; [[setting-team-norms-for-code-review-and-merge-etiquette]] and [[mediating-between-two-engineers-after-a-public-review-argument]] cover what to do when a review turns sharp.

## The leak the team nearly published

Posts leak in ways that do not feel like leaks. Three things happened to this team in the first year, and they are all common.

An internal post about a slow dashboard query carried a screenshot. Nobody saw that the filter box showed a customer's name until a reader mentioned it two days after publication. The post was internal and the damage was small, but the team pulled it, replaced the image, and checked who had opened it. The lesson was that a screenshot is data, and that image metadata and the alt text are separate surfaces from the pixels.

The public draft that followed was cleaner, and the author had done a careful pass. Between the author's pass and publication, a reviewer suggested adding "a quick real example" and the author pasted a configuration block from a staging cluster, with a bucket name and an internal hostname in a comment. The second pass had not been repeated, because the first one felt like it counted. Redacting the first draft is not enough; leaks return in edits.

The third was subtler. The post was generated by a static site builder that pulled a table from a data file at build time. The source Markdown was clean. The rendered page was not, because the data file contained account IDs. The lesson was to check the output the reader sees, and to check it again whenever anything changes.

[[bus-factor-and-knowledge-transfer]] says never to record secrets or customer data on screen in a walkthrough; the same rule applies to screenshots and posts, and it needs the same discipline. For what may leave the building at all, the policy table in [[writing-an-ai-assistant-policy-for-a-platform-team]] is a good model, and the handling rules are in [[standards/data-classification-and-handling-standard]].

### What to check, at minimum

- Tokens, keys and passwords in snippets, command history and environment dumps.
- Hostnames, IP addresses, account and project IDs, bucket names and internal URLs.
- Email addresses, user IDs, request IDs and anything in a log line that identifies a person or a customer.
- Screenshots of dashboards and consoles, including filter boxes, tab titles, notifications and image metadata.
- Example payloads copied from production, even trimmed ones.
- Customer names in incident timelines and in chart titles.
- Code comments, alt text, captions and the "quick example" added in the last review round.
- The rendered output, not only the source, every time the post changes.

### Layering the controls

No single control is enough, and each fails in a known way.

| Layer                          | What it gives you                                                | How it fails                                                                                                          |
| ------------------------------ | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Author and peer read           | Catches meaning: a customer name that no pattern knows           | People stop seeing familiar things; tired reviewers skim                                                              |
| Local pre-commit hook          | Fast feedback before the commit exists                           | Can be skipped with `git commit --no-verify`, and a fresh clone does not have it until someone installs it            |
| CI scan of the rendered output | The real control: it runs for everyone, on what readers will see | Only as good as its patterns; needs a person to triage findings                                                       |
| Platform push protection       | Blocks known secret types at the server                          | Covers only the secret types the platform supports, and plan availability differs, so check the current documentation |

For secrets specifically, [[patterns/secret-scanning-pre-commit-and-ci]] describes the gitleaks layering, and [[runbooks/leaked-credential-rotation]] is what to do when something does get out. I would not copy a version or a subcommand from a blog post, mine included: gitleaks has changed its command names between releases, so read the release notes of the version you pin. The script below is complementary. It looks for the things a secret scanner ignores, such as internal hostnames, customer names, addresses and images.

## Bringing in the engineers who do not volunteer

Nadia, an engineer on this team, said little in design reviews and nothing in the all-hands. Her written comments in review threads were the best-reasoned on the team, and the ingress decision, it turned out, was hers. The manager's mistake for a year was to read her silence in meetings as having no opinion, or worse as agreement. It was a channel problem. A writing culture helps people like Nadia, but only if you treat it as a way to offer a channel, not as another stage on which everyone must perform. Written-first can equalise voice, and it can also let someone hide behind a form, and neither is automatic. [[accommodations-and-neurodivergent-engineers]] is the right frame for people for whom written work is an adjustment, and [[psychological-safety-in-platform-teams]] for the general conditions that let anyone speak up.

What worked, in rough order:

1. Ask, privately, what the person would write about if it were easy, and what has stopped them. Do not start with a topic you chose.
2. Offer an editor, not a ghostwriter: a peer spends thirty minutes interviewing the author, drafts from the notes, and hands it back. The author rewrites it in their own words and owns every claim.
3. Let the author pick the format and size. A short post, a diagram with a page of text or a paragraph in the weekly note all count.
4. Say plainly that not publishing is an acceptable answer, and mean it.
5. Keep the credit with the author, by name, in the post, in the team's recognition and in the review.

It went wrong once. The first editor was the manager, and the draft came back sounding like the manager. Nadia read it, said it was fine, and quietly withdrew it a week later. A senior editor can overwrite a junior author without meaning to, and a manager's edit is not neutral. The next attempt used a peer as editor, kept Nadia's own phrases from the interview and gave her the last word on every sentence. That post was the ingress decision, and it is the one the lead now pastes into the channel.

Recognition is the other half. If the promotion process counts incidents and launches but not writing, then writing is unpaid extra work, and the people who do it are taxed. Tie it to the expectations you already have: [[career-ladder-devops]] lists writing design documents as a communication behaviour, and [[promotion-calibration-and-sponsorship]] and [[pay-reviews-raises-and-counter-offers]] discuss how visible, loud work gets rewarded over quiet strong work. [[preventing-hero-culture-and-recognising-quiet-work]] has the broader case for counting what does not shout. [[merging-two-platform-team-cultures]] shows a version of the same effect: written updates that happen to favour one side of a merged team, and quiet people getting quieter.

## Signs the culture is not taking hold

- Posts are short, vague and arrive in a burst at the end of the month.
- One or two authors write nearly everything, and juniors conclude that writing is for leads.
- Weekly notes list activities, not decisions, and nobody quotes them.
- The weekly note is read by the manager only. Ask three consumers what was in last week's; if they cannot say, it is not working.
- Reviews stall, authors stop chasing, and drafts go quiet.
- Everything important is still decided in a call and written up, if at all, afterwards by the same person.
- Nobody links to old posts. A blog that is never cited is not being used.

## When to do less

Not every team needs a blog. A team of three, sitting together, whose consumers can walk over, probably needs a decision paragraph in its merge requests and a shared document of what it knows, and little else. A team in a bad quarter, during a reorganisation or after a crisis, should not start a new habit on top of an old one; wait. And a team that already shares knowledge well another way may not need to replace it. [[running-a-community-of-practice-across-platform-teams]] describes a talk-based alternative, with its own failure mode of talk shows nobody learns from, and the two work best together: a post is what a good talk leaves behind.

## Artefacts to adapt

Four things to copy. The first two are templates, the third is a script with an exercise, and the fourth is a prompt for a conversation.

### Weekly note

```markdown title="weekly-note-template.md"
# Platform weekly note: week of <date>

Author this week: <name> Next: <name> Backup: <name>

## Shipped

- <what changed for consumers, with a link>

## Decided, and why

- <decision in one line.> Why: <one sentence.> Rejected: <one alternative.>

## At risk

- <thing, owner, what would unblock it>

## What we need from you

- <ask, who it is for, by when>

## Heads-up

- <dated changes consumers should plan for; link the announcement>

Left out on purpose: activity without an outcome ("worked on", "continued").
```

For announcing something that breaks consumers, use [[announcing-a-breaking-platform-change-to-developers]] and not the weekly note; the note links to it. For a long design document, the one-page summary in [[stakeholder-communication]] is what busy readers will actually open.

### Post checklist

```text title="post-checklist.txt"
Post: <title>        Author: <name>        Audience: internal / public
Peer reviewer: <name>   Clarity reader: <name>   Backup: <name>
Review agreed for: <date, at least two working days after the draft>

Before the first review
[ ] One sentence says what the reader will be able to do after reading
[ ] Claims are ones I can support; opinions are marked as opinions
[ ] Code and config examples are invented or sanitised, not pasted
[ ] Screenshots reviewed pixel by pixel, filter boxes and tabs included
[ ] Alt text and captions written from scratch

Before publishing (repeat after every edit)
[ ] prepublish-check run on the source and on the rendered output
[ ] Metadata stripped from images
[ ] No customer names, IDs or timelines
[ ] No internal incident detail that is still under review
[ ] Security reviewed: <name, date>   (public: legal / comms too, per policy)
[ ] Author approves final text

After
[ ] Archived and linked from the weekly note
[ ] If something leaked: pull the post, tell <owner>, rotate anything exposed
```

### Pre-publish check

Run it on the source and on the rendered output. It scans every file that is not an image (binaries are skipped by grep), so search indexes, feeds and scripts are covered, and it prints how many files it scanned. It fails with a non-zero exit code when anything matches, refuses to run without your internal domain and a customer list kept outside the blog repository, and never defaults silently. It reports shapes of secrets, addresses outside the documentation ranges, email addresses outside example domains, bucket URLs, your internal domain and any customer on the list, and lists every image for a human to look at.

```bash title="prepublish-check.sh"
#!/usr/bin/env bash
# prepublish-check.sh: scan posts, rendered pages and images for leaks before publishing.
set -Eeuo pipefail

usage() {
  cat <<'USAGE'
Usage: INTERNAL_DOMAIN=<domain> CUSTOMER_LIST=<file> prepublish-check.sh <file-or-dir>...

Required environment:
  INTERNAL_DOMAIN  your internal DNS suffix, matched as a fixed string
  CUSTOMER_LIST    file with one customer name per line, kept outside the blog repository

Exit codes: 0 clean, 1 findings, 2 bad usage or setup.
USAGE
}

die() { printf 'error: %s\n' "$*" >&2; exit 2; }

[[ "${1:-}" == "--help" || "${1:-}" == "-h" ]] && { usage; exit 0; }
[[ $# -ge 1 ]] || { usage >&2; exit 2; }
[[ -n "${INTERNAL_DOMAIN:-}" ]] || die "INTERNAL_DOMAIN is not set"
[[ -r "${CUSTOMER_LIST:-}" ]] || die "CUSTOMER_LIST is not set or not readable"
[[ -s "$CUSTOMER_LIST" ]] || die "CUSTOMER_LIST is empty, refusing to pass silently"

out="$(mktemp)"
[[ -n "$out" && -f "$out" ]] || die "could not create a temporary file"
trap 'rm -f -- "$out"' EXIT
report() { sed "s|^|$1: |" >>"$out"; } # rule name, then grep output on stdin

for target in "$@"; do
  [[ -e "$target" ]] || die "no such path: $target"
done

scanned=0
while IFS= read -r -d '' f; do
  scanned=$((scanned + 1))
  grep -IHnE -e '-----BEGIN [A-Z ]*PRIVATE KEY-----' "$f" | report private-key || true
  grep -IHnE -e 'AKIA[0-9A-Z]{16}' -e 'gh[pousr]_[A-Za-z0-9]{36,}' "$f" | report token-shape || true
  grep -IHniE -e '(password|passwd|secret|token|api[_-]?key)[[:space:]]*[:=][[:space:]]*["'\'']?[A-Za-z0-9/+_.-]{8,}' "$f" | report assignment || true
  grep -IHnoE -e '([0-9]{1,3}\.){3}[0-9]{1,3}' "$f" \
    | grep -vE -e ':(192\.0\.2|198\.51\.100|203\.0\.113)\.[0-9]+$' | report ip-address || true
  grep -IHnoE -e '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}' "$f" \
    | grep -viE -e '@example\.(com|org|net)$' | report email || true
  grep -IHnE -e '(gs|s3)://[A-Za-z0-9._-]+' "$f" | report bucket || true
  grep -IHnF -e "$INTERNAL_DOMAIN" "$f" | report internal-host || true
  grep -IHniFf "$CUSTOMER_LIST" "$f" | report customer-name || true
done < <(find "$@" -type f ! \( -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.gif' -o -iname '*.webp' \) -print0)
[[ "$scanned" -gt 0 ]] || die "no text files found under: $*"

while IFS= read -r -d '' img; do
  printf 'manual-review: %s (look at the pixels, then strip metadata)\n' "$img" >>"$out"
done < <(find "$@" -type f \( -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.gif' -o -iname '*.webp' \) -print0)

if [[ -s "$out" ]]; then
  sort "$out"
  printf '\n%d finding(s). Fix the source, rebuild, and run again on the rendered output.\n' "$(wc -l <"$out" | tr -d ' ')" >&2
  exit 1
fi
printf 'clean: no findings in %d file(s)\n' "$scanned"
```

To hook it in locally, add a pre-commit entry. The developer's shell must export `INTERNAL_DOMAIN` and `CUSTOMER_LIST`, otherwise the hook stops with exit code 2, which is the intended behaviour. Run the same script in CI on the built site as the control that counts, since the hook is skippable.

```yaml title=".pre-commit-config.yaml"
repos:
  - repo: local
    hooks:
      - id: prepublish-check
        name: prepublish leak check
        entry: scripts/prepublish-check.sh
        language: script
        files: ^posts/
```

An exercise to see it work. Save it as a script and run it with bash; it removes its temporary directory on exit. It builds a throwaway post with deliberate leaks in a guarded temporary directory, assuming the script is saved as `scripts/prepublish-check.sh` in your current directory and made executable. All names are invented.

```bash title="leak-exercise.sh"
set -Eeuo pipefail
WORK="$(mktemp -d)"
[[ -n "$WORK" && -d "$WORK" ]] || { echo "mktemp failed" >&2; exit 1; }
trap 'rm -rf -- "$WORK"' EXIT
mkdir -p "$WORK/post" "$WORK/private"
printf '%s\n' "Northwind Retail" "Contoso Freight" > "$WORK/private/customers.txt"
cat > "$WORK/post/index.md" <<'POST'
# Why we moved the ingress

Errors for Contoso Freight peaked at 14:02.
Test from 10.4.2.17 against build.corp.example, or 203.0.113.9.
Questions to dana.real@mail.test or team@example.com.
export API_TOKEN=abcd1234efgh5678
Reports land in gs://prod-reports-bucket/daily.
![dashboard](dashboard.png)
POST
touch "$WORK/post/dashboard.png"
SCRIPT="$PWD/scripts/prepublish-check.sh"
rc=0
( cd "$WORK" && INTERNAL_DOMAIN=corp.example CUSTOMER_LIST="$WORK/private/customers.txt" "$SCRIPT" post ) || rc=$?
echo "exit=$rc"
```

Expected output, ending with the exit code of the script:

```text
assignment: post/index.md:6:export API_TOKEN=abcd1234efgh5678
bucket: post/index.md:7:Reports land in gs://prod-reports-bucket/daily.
customer-name: post/index.md:3:Errors for Contoso Freight peaked at 14:02.
email: post/index.md:5:dana.real@mail.test
internal-host: post/index.md:4:Test from 10.4.2.17 against build.corp.example, or 203.0.113.9.
ip-address: post/index.md:4:10.4.2.17
manual-review: post/dashboard.png (look at the pixels, then strip metadata)

7 finding(s). Fix the source, rebuild, and run again on the rendered output.
exit=1
```

Note what it left alone: `203.0.113.9` is in a documentation range and `team@example.com` is an example address. Then fix the post, run it again and expect `clean: no findings in 1 file(s)` with exit code 0, and look at the screenshot with your own eyes anyway.

### A conversation with a quieter engineer

```text title="quieter-engineer-conversation.txt"
Before: pick a calm moment and a private place. Do not frame it as a
development gap. Have a peer editor in mind, not yourself, if they want one.

Open: I have noticed your written comments are some of the clearest on the
team. I would like more of the team to be able to read them. No obligation.

Ask: What would you write about if it were easy? What stops you today:
time, topic, confidence, review, being seen? What would help?

Offer, one at a time: a peer who interviews you and drafts from notes;
your own topic and size; a paragraph in the weekly note; or nothing.

Agree: what happens next and by when, who the editor is, who reviews, and
that you decide the final words. Say you will not mention the post in a
review without asking.

Afterwards: check in within a fortnight. Credit them by name in the post
and the weekly note. Ask what to change for the next person.
```

## Common mistakes

- Launching the habit as a mandate with a quota, and getting filler.
- Letting the most senior person write everything, so juniors learn that writing is for leads.
- Weekly notes full of activity and empty of decisions, read by the manager only.
- Posts that wait weeks in one person's queue, or are first reviewed the day before publication.
- A single gatekeeper who becomes the bottleneck and the quiet blocker.
- Making writing unpaid extra work that the promotion process does not count.
- Redacting only the first draft, and not re-checking after edits, images, alt text and the last-minute example.
- Checking the source and not the rendered page.
- Publishing a public post that describes an internal incident before the internal review has finished.
- Reading a quiet engineer's silence in meetings as agreement.
- Using a manager as the editor of a junior's first post.
- Treating a pattern scanner as proof that nothing leaked.

## Sources

- CNBC, "What Jeff Bezos learned from requiring 6-page memos at Amazon" (2018), <https://www.cnbc.com/make-it/2018/04/23/what-jeff-bezos-learned-from-requiring-6-page-memos-at-amazon.html>. Reported, not re-checked against the original.
- CNBC, "Jeff Bezos: This is the smartest thing we ever did at Amazon" (2019), <https://www.cnbc.com/make-it/2019/10/14/jeff-bezos-this-is-the-smartest-thing-we-ever-did-at-amazon.html>. Reported, not re-checked; reading times vary between accounts.
- Secondary summary of Google design docs, <https://leadershipintech.com/newsletters/1969-design-docs-at-google>. I could not reach the primary article by Malte Ubl, so treat it as unverified.
- Malte Ubl, "Design Docs at Google" and an earlier draft, <https://www.industrialempathy.com/posts/design-doc-a-design-doc/>. I did not read it in full.
- GitHub documentation on secret scanning and push protection: check the current page for supported secret types and plan availability. I did not verify it.
- The gitleaks README and release notes: check the subcommand names and options of the release you pin. I did not verify them.

## Related

- [[rfc-and-design-review-process]]
- [[docs-ownership-and-documentation-culture]]
- [[sponsoring-talks-and-external-speaking]]
- [[writing-an-ai-assistant-policy-for-a-platform-team]]
- [[bus-factor-and-knowledge-transfer]]
- [[preventing-hero-culture-and-recognising-quiet-work]]
- [[psychological-safety-in-platform-teams]]
- [[managing-up-and-your-manager]]
- [[platform-team-across-time-zones]]
- [[team-rituals-and-meeting-cadence]]
- [[running-a-community-of-practice-across-platform-teams]]
- [[decision-journal-and-post-decision-reviews]]
- [[stakeholder-communication]]
- [[announcing-a-breaking-platform-change-to-developers]]
- [[career-ladder-devops]]
- [[promotion-calibration-and-sponsorship]]
- [[merging-two-platform-team-cultures]]
- [[accommodations-and-neurodivergent-engineers]]
- [[patterns/secret-scanning-pre-commit-and-ci]]
- [[sunsetting-a-platform-you-built]]
