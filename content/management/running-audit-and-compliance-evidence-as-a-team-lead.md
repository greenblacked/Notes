---
title: "Leading a platform team through an audit"
description: "Scope a security or compliance audit, automate repeatable evidence, prepare for auditor questions, handle findings and protect the team's sanity."
type: guide
tags:
  - management
  - leadership
  - audit
  - compliance
created: 2026-12-03
modified: 2026-12-03
draft: false
---

The auditors' request is short and polite: they would like "a walkthrough of how production changes are approved, and a sample of evidence for the period". Nobody on the platform team has ever been asked this directly. The security lead has, in the past, taken screenshots; the person who did that left in the spring. You are now the person who has to answer, and you realise you do not know where half the evidence lives.

An audit is not a technical problem with a deadline attached. It is a project with an outside reader, a fixed date, a vocabulary you did not choose and a team that would rather be shipping. The technical part, proving that a control worked, is the smaller share of it. Most of the lead's job is deciding what is in scope, making sure the same evidence can be produced twice without heroics, putting the right person in front of the auditor and keeping the team from burning out for a result that is, in the best case, a report nobody reads. The engineering side of evidence (sources, retention, tamper-evidence) is in [[compliance/audit-evidence-collection-and-retention]]; the controls themselves are in [[compliance/soc2-for-ci-cd-controls]] and [[compliance/common-control-framework-for-platform-teams]]. This note is about leading the people and the process around them.

> [!warning] Not legal or audit advice
> This is general engineering-management guidance. Your auditor, assessor or counsel decides what satisfies a control or an obligation, and the wording of any framework is theirs to interpret. I deliberately do not cite control numbers: they change between editions, so check them against the current version of the framework you are audited against.

> [!info] Scope and what is not verified
> The case below is invented and illustrative. Nothing in it was measured and no real organisation or auditor is described. I did not check any framework text, auditor methodology or tool behaviour while writing, and the scripts were run only against local dummy data (the cluster collector was not run against a real cluster, and the macOS `shasum` flags used in the fallback were not verified). Treat every sampling, retention or timing statement as an example and confirm with your own auditor.

## A platform team's first period-of-operation audit

A platform team of seven runs GKE clusters, a GitLab-based delivery pipeline and the shared Terraform estate for a company that has just signed a customer who requires an independent report on its controls. The company chose an observation period of one quarter (the kind of period-based report some frameworks call Type II; yours may use different terms), which means the auditors will not only ask whether a control exists but sample whether it operated throughout the period. The team had controls, in the sense that people mostly did the right things. It had very little evidence, in the sense that a stranger could check.

### Week 1: deciding what is in scope

The first decision was the shape of the scope, and there were two tempting wrong answers.

The broad answer: put the whole platform in, on the logic that it is all one system and a clean story is easier to tell. The narrow answer: put in only the production delivery path and the two clusters that hold customer data, on the logic that anything outside is outside. The compliance lead, who owned the relationship with the auditors, preferred broad because it avoided awkward questions about where the line was drawn. The platform lead preferred narrow because every system in scope is a system that must produce evidence for a whole quarter.

The decision went narrow, with a written boundary. In scope: the production clusters, the pipelines that deploy to them, the identity and access groups that grant production access and the Terraform that defines the above. Out of scope, stated explicitly: the sandbox clusters, internal tooling with no customer data path, and the old Jenkins controller that was being retired. Two things made this safer than it sounds. The boundary was drawn by data path, not by who owned what, so it could be explained in one sentence. And the out-of-scope list was written down and shared with the compliance lead, so nobody discovered in week eight that the auditors assumed it was in.

Narrow has a cost. A narrow scope means a narrower report and, for some customers, a harder conversation. A broad scope means more evidence, more exceptions and more things that can produce a finding. If the contract or the customer dictates scope, you do not get this choice; ask early what is dictated and what is discretionary.

The gap showed up in week five, at a boundary nobody had walked. The sandbox clusters could reach a shared artifact registry that sat inside the scope, and an auditor asked why the registry's access list included sandbox service accounts. The honest answer was that nobody had thought about it. Draw the boundary, then walk its edges: shared registries, shared CI runners, shared identity groups and shared logging.

### Weeks 2 to 3: evidence that can be produced twice

The first plan for evidence was the one the old process implied: when asked, someone takes a screenshot or runs a query by hand. Two people argued against it. The cost of manual evidence is not the first collection. It is that the second collection, for a later sample or a re-test, is done by a different person with different habits, and the two do not match.

The alternative was to make evidence a scheduled job: a small set of named collectors that run on a calendar, write their output to a read-only store and record a checksum for each file. A collector is a command that outputs the state of one thing, such as who holds cluster-admin or what branch protection says about the main branch of the infrastructure repository. A run produces a dated folder with a manifest. A reviewer can re-run the verification a year later and know whether the files changed.

There was a genuine disagreement about how much to automate. One engineer wanted to wire up full continuous monitoring for every control before the audit. The team lead chose a smaller first step: eleven collectors for the controls most likely to be sampled, run monthly by hand with the script, then moved to a schedule once the output was stable. Reasoning: automation of something you have not yet run by hand tends to encode your misunderstanding of it. Continuous monitoring is a good destination ([[compliance/continuous-control-monitoring-gcp-and-gke]]), and a poor week-two project.

The first scheduled run looked like a success and produced nothing useful, because the collector for access groups used a service account that could see the groups but not their members. The file was well-formed, the checksum was correct and the content was an empty list. The lesson the team took: every collector needs a sanity assertion (for example, "this list must not be empty" or "this count must be at least the number of known admins") and the run must fail loudly if it does not hold. A collector that cannot tell you it saw nothing is worse than none.

### Weeks 4 to 6: the auditor's questions

The auditors worked in two modes: written requests ("provide a list of all production changes in the period") and walkthroughs (a call where someone shares a screen and explains how a change moves from merge request to production). The lead's first decision was who talked.

The temptation is to put your best engineer in the room, because they know the most. The risk is that your best engineer answers the question they think is being asked, volunteers three adjacent facts, and turns a narrow sample into a broad one. The team settled on a split. One named person, the platform lead, was the single point of contact for requests and answered in writing, and the engineers who ran each area joined walkthroughs for their area only, with a short briefing beforehand. The briefing was three rules: answer the question asked, say "I will confirm and come back" instead of guessing, and never describe a control as working unless the evidence shows it. A fourth rule sat above them: a known control failure, or any fact that changes the answer, is never withheld, and it goes to the single contact or the compliance lead the same day.

Auditor questions have two properties worth planning for. First, a question is usually a sample in disguise. "Show me how access is removed when someone leaves" becomes "show me these four leavers, with the dates." If your evidence is a population (every leaver, every production change) with timestamps, any sample the auditor picks can be answered from it. If your evidence is a story, each sample becomes a new investigation. Second, ask the auditor what they are trying to establish, politely and often. It is not evasion. Knowing that a question is about whether approval happens before deployment, not after, changes which evidence you offer.

The trouble started when a request for "all production changes in the quarter" was answered from the pipeline's deploy history, and the auditor then asked about three emergency fixes that had been applied with `kubectl` directly during an incident. They were in the cluster audit log and not in the pipeline. The team had an emergency-change practice that worked well and was documented nowhere, and the gap was visible only because two evidence sources disagreed. The resolution was honest: describe the practice as it is, show the incident ticket and the retrospective approval, and tell the auditor that it is an exception path ([[compliance/policy-exception-and-waiver-process]]). Hiding it would have been far worse than the gap.

### Weeks 7 to 9: findings

The draft report had three observations. Two were fair: access reviews had been done, but one quarter's sign-off lacked a date; and the emergency-change path had no written procedure. The third started as a disagreement about scope. The auditor read the pipeline's approval rule as allowing an author to approve their own merge request when the project had a single maintainer, and wrote that as a gap. The team's first view was that the rule applied to a repository that was out of scope.

The decision was whether to dispute. The platform lead had a short list of tests before contesting anything. Is the factual claim correct, and can we show it from evidence? Is the disagreement about the facts or about the interpretation? Does disputing it cost more, in relationship and effort, than accepting it with a remediation date? For the third observation the team checked the evidence, and the disagreement fell apart on the facts: the repository really was in the pipeline's reach, and the team had been wrong about scope at that edge from week one. With nothing left to argue, they accepted it and wrote a management response with a dated fix.

Management responses reward plainness. A good one states what happened without defensiveness, says what has already changed (with evidence) and gives a date for what has not. A weak one explains why the finding is unfair. Auditors read many of these; the plain ones stand out. And a finding is not a verdict on the team. If the lead treats it as one, the team will learn to hide gaps the next time, which is the opposite of what an audit is for ([[psychological-safety-in-platform-teams]]).

### The whole time: keeping the team sane

Audit work has an unpleasant shape. It is detailed, it is mostly interruption, and it arrives with a date nobody on the team chose. By week five two engineers were visibly tired and one had stopped speaking up in planning.

The things that helped were mundane. The lead capped audit work at one named person per area and a visible share of capacity, set before the quarter started and written into the plan, so it did not quietly eat the roadmap ([[protecting-your-own-load-as-a-lead]]). Requests went through the single contact, so engineers did not get five direct messages from five people. Each request had an owner and a due date in one tracker, so "who is doing this" was never a question. And the lead said out loud, in the team meeting, what the audit was for and what it was not for: it was a customer requirement, not a judgement of anyone's work.

The lead's own mistake was absorbing far too much of the auditor traffic personally in the first three weeks, answering every question the same day and becoming the bottleneck. By week four they were the only person who could answer anything. That is a delegation failure ([[delegation-and-ownership]]), and it was fixed by moving each area's routine answers to its owner, with a review before sending.

### Afterwards

In the retrospective the team wrote down five things. The scope boundary should have been walked at its edges in week one. Collectors need sanity assertions. The emergency-change practice needs a short written procedure that matches reality. Evidence collection should run on a calendar all year, since the next period begins the day this one ends. And the single point of contact model worked and should stay. The retrospective followed the method in [[decision-journal-and-post-decision-reviews]], and the actions went into the normal backlog with owners, not into a side list that nobody opens.

## Where the arguments are

**Narrow or broad scope.** Narrow means less to evidence and a smaller report; broad means a simpler story and, sometimes, a customer who is satisfied without further questions. If the choice is yours, make it by data path and write down the boundary, including what you deliberately excluded.

**Automate first or understand first.** Automating a control you have not yet evidenced by hand tends to bake in a misreading. Doing everything by hand means every collection is a different person's best effort. My preference is a short manual run with a script, then a schedule, then monitoring, but a team with strong tooling might reasonably go faster.

**One voice or many.** A single contact keeps answers consistent and protects engineers, and it can become a bottleneck and a single point of failure. Walkthroughs by area owners keep technical answers accurate and risk over-sharing. The briefing and the review step are what make the mix work.

**Dispute or accept.** Dispute facts that are wrong, with evidence. Accept interpretations that are defensible, with a dated fix, and save your credibility for the ones that matter.

## When to slow down or say no

Some requests should not be answered at speed. If an auditor asks for something that would expose personal data in logs, check with your privacy contact before sending anything ([[compliance/pci-dss-and-gdpr-for-devops-logs-and-data]]). If a request would require access to a system outside the agreed scope, return to the scope document before agreeing. If the team is asked to produce evidence for a control that does not exist yet, say so; do not assemble a retrospective story. And if the audit date collides with a major migration or an incident review, that is a conversation for your manager and the compliance lead early, not a quiet sacrifice by the team. [[saying-no-and-managing-the-platform-intake-queue]] has useful language for the intake side.

## Artefacts to copy

Four things to adapt. The scripts are plain bash that also runs under zsh on macOS and Linux, and they were tested only against dummy collectors.

The first is a collector runner. It runs each named collector, stores the output and writes a checksum manifest, refuses to overwrite an earlier run and exits non-zero if any collector fails.

```bash title="collect.sh"
#!/usr/bin/env bash
# Run each collector listed in a file and store output plus a sha256 manifest.
set -Eeuo pipefail

usage() {
  printf "%s\n" "usage: collect.sh <collectors-file> <out-dir>" >&2
  printf "%s\n" "  collectors-file: lines of 'name|command', # for comments" >&2
  printf "%s\n" "  env: PERIOD_LABEL (required, e.g. 2026-Q4)" >&2
  exit 2
}

[[ $# -eq 2 ]] || usage
collectors=$1
out=$2
: "${PERIOD_LABEL:?PERIOD_LABEL must be set, for example 2026-Q4}"
[[ -r $collectors ]] || { printf "%s\n" "cannot read $collectors" >&2; exit 1; }
[[ -e $out ]] && { printf "%s\n" "refusing to reuse existing $out" >&2; exit 1; }

mkdir -p -- "$out"
failures=0
ran=0
# '|| [[ -n $name ]]' keeps a last line that has no trailing newline.
while IFS='|' read -r name cmd || [[ -n $name ]]; do
  [[ -z ${name// } || $name == \#* ]] && continue
  [[ -n $cmd ]] || { printf "%s\n" "bad line for $name" >&2; exit 1; }
  if [[ ! $name =~ ^[A-Za-z0-9_.-]+$ || $name == . || $name == .. ]]; then
    printf "%s\n" "invalid collector name: $name" >&2; exit 1
  fi
  if [[ -e $out/$name.txt ]]; then
    printf "%s\n" "duplicate collector name: $name" >&2; exit 1
  fi
  ran=$((ran + 1))
  if bash -c "$cmd" > "$out/$name.txt" 2> "$out/$name.err"; then
    printf "%s\n" "ok    $name"
  else
    printf "%s\n" "FAIL  $name (see $out/$name.err)"
    failures=$((failures + 1))
  fi
done < "$collectors"

if (( ran == 0 )); then
  printf "%s\n" "no collectors found in $collectors; refusing to write an empty evidence folder" >&2
  exit 1
fi

(
  cd -- "$out"
  {
    printf "%s\n" "period: $PERIOD_LABEL"
    printf "%s\n" "collected_at: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
    printf "%s\n" "failures: $failures"
  } > MANIFEST.meta
  if command -v sha256sum >/dev/null; then
    sha256sum -- *.txt *.err MANIFEST.meta > SHA256SUMS
  else
    shasum -a 256 -- *.txt *.err MANIFEST.meta > SHA256SUMS
  fi
)
printf "%s\n" "wrote $out (failures: $failures)"
(( failures == 0 )) || exit 1
```

The second re-checks a stored run, which is what you do before handing a folder to anyone. Be clear about what it proves: `SHA256SUMS` detects accidental change only, because anyone who can rewrite the files can rewrite the sums too. Tamper-evidence needs the manifest or its hash kept where the collector identity cannot rewrite it, such as a retention-locked bucket, a signed commit or the audit ticket. The collectors file is code that decides what counts as evidence, so keep it in a reviewed repository with the same controls as a pipeline. The evidence folder holds identities and `.err` output, so give it access control like any other sensitive record.

```bash title="verify.sh"
#!/usr/bin/env bash
# Re-check an evidence folder against its SHA256SUMS.
set -Eeuo pipefail
[[ $# -eq 1 && -d $1 ]] || { printf "%s\n" "usage: verify.sh <evidence-dir>" >&2; exit 2; }
cd -- "$1"
[[ -f SHA256SUMS ]] || { printf "%s\n" "no SHA256SUMS in $1" >&2; exit 1; }
if command -v sha256sum >/dev/null; then
  sha256sum --check --quiet SHA256SUMS
else
  shasum -a 256 --check --quiet SHA256SUMS
fi
printf "%s\n" "verified $(wc -l < SHA256SUMS | tr -d ' ') files"
```

The collectors file holds one `name|command` per line. The cluster collector is read-only and refuses to run without an explicit context, so it cannot quietly query the wrong cluster. The second collector includes a sanity assertion, as described above: it fails if nothing is found.

```text title="collectors.txt"
# name|command
repo-protection|echo "replace with a read-only query of your Git host"
cluster-admins|kubectl --context "${KUBE_CONTEXT:?KUBE_CONTEXT must be set}" get clusterrolebindings -o jsonpath='{range .items[?(@.roleRef.name=="cluster-admin")]}{.metadata.name}{"\t"}{range .subjects[*]}{.kind}/{.name}{" "}{end}{"\n"}{end}' | awk 'NF{n++; print} END{if(n<1) exit 1}'
```

The cluster collector selects bindings by their `roleRef`, not by the binding's name, and prints each binding with its subjects, so the stored file shows who actually holds cluster-admin. Replace the placeholder first line with a real query before use, and run `export KUBE_CONTEXT=...` with the production context you intend to read: the collector runs in a child `bash -c`, where an unexported variable is not visible and the run fails. In a lab, `kind-lab` is the context to use; never default to it in a script that could be pointed at something real.

A dry run with only the placeholder collector, in a temporary folder (it runs in a subshell that stops on the first error, and the cleanup removes only the exact directory `mktemp` made, and only if it sits under the system temp directory):

```bash
(
  set -Eeuo pipefail
  export PERIOD_LABEL=2026-Q4
  tmp=$(mktemp -d)
  trap 'if [[ -n ${tmp:-} && -d ${tmp:-} && ( $tmp == /tmp/* || $tmp == "${TMPDIR:-/nonexistent}"* ) ]]; then rm -rf -- "$tmp"; fi' EXIT
  printf '# name|command\nsample|echo hello\n' > "$tmp/c.txt"
  ./collect.sh "$tmp/c.txt" "$tmp/out"
  ./verify.sh "$tmp/out"
  printf 'tampered\n' >> "$tmp/out/sample.txt"
  ./verify.sh "$tmp/out" || echo "tamper detected"
)
```

Expected output:

```text
ok    sample
wrote /tmp/tmp.XXXXXXXXXX/out (failures: 0)
verified 3 files
sample.txt: FAILED
sha256sum: WARNING: 1 computed checksum did NOT match
tamper detected
```

The path differs on your machine, and on macOS `shasum` words the failure message differently.

The third is a request tracker, one row per auditor request, kept in whatever tracker the team already uses.

```markdown title="audit-request-log.md"
| ID  | Received | Requester | What was asked (verbatim) | What they are trying to establish | Owner      | Due    | Evidence source      | Reviewed by           | Sent   |
| --- | -------- | --------- | ------------------------- | --------------------------------- | ---------- | ------ | -------------------- | --------------------- | ------ |
| 001 | <date>   | <name>    | <paste exactly>           | <ask, then write it down>         | <one name> | <date> | <collector or query> | <second pair of eyes> | <date> |

Rules: one owner per row. Nothing is sent until a second person has read it.
Scope questions go to the compliance lead before any answer. Personal data in an
attachment goes to the privacy contact first.
```

The fourth is a briefing card for engineers joining a walkthrough, and an exercise to go with it.

```text title="walkthrough-briefing.txt"
Before the call: read the request, know which control it relates to, and know
what evidence you would show. Agree who speaks for which part.

During: answer the question asked. If you do not know, say "I will confirm and
come back" and note it. Describe what happens, not what should happen. Do not
volunteer systems that are outside the agreed scope. This never covers a
known control failure or a fact that changes the answer: raise it with the
single contact or the compliance lead the same day.

After: send the contact your notes within the day, including anything you
promised to confirm.
```

Exercise: take one control your team already believes it meets, such as "production changes are reviewed before deployment". Write the population query (every production change last month, with approver and timestamp) and run it. Count how many rows lack an approver or have an approval after the deploy. Whatever the number, you have just done the auditor's sampling yourself, with time to fix what you find.

## Common mistakes

- Drawing a scope boundary without walking its edges: shared registries, runners, identity groups and logging.
- Collecting evidence by hand each time, so two collections never match.
- Collectors that succeed with empty output and no assertion.
- Putting the most knowledgeable engineer in every call without a briefing.
- Answering a question the auditor did not ask, and so widening the sample.
- Hiding an undocumented practice such as emergency changes instead of describing it as an exception path.
- Disputing every finding, or accepting every finding, instead of separating facts from interpretation.
- Describing a control as working in the present tense when the evidence only supports the past.
- Letting audit work consume the roadmap unannounced, or the lead become the only person who can answer.
- Treating the report as the end instead of starting the next period's collection.

## Related

- [[compliance/audit-evidence-collection-and-retention]]
- [[compliance/soc2-for-ci-cd-controls]]
- [[compliance/common-control-framework-for-platform-teams]]
- [[compliance/continuous-control-monitoring-gcp-and-gke]]
- [[compliance/policy-exception-and-waiver-process]]
- [[compliance/pci-dss-and-gdpr-for-devops-logs-and-data]]
- [[protecting-your-own-load-as-a-lead]]
- [[delegation-and-ownership]]
- [[psychological-safety-in-platform-teams]]
- [[decision-journal-and-post-decision-reviews]]
- [[saying-no-and-managing-the-platform-intake-queue]]
- [[stakeholder-communication]]
