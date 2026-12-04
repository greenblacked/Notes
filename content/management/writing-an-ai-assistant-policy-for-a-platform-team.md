---
title: "Writing an AI assistant policy for a platform team"
description: "A team policy for AI coding and chat assistants: what may be pasted, reviewing generated infra code, secrets, licensing, logging and a measured rollout."
type: guide
tags:
  - management
  - ai
  - security
  - team-process
created: 2026-12-03
modified: 2026-12-03
draft: false
---

Somebody on the team pastes a chunk of a Terraform plan into a chat assistant to ask why a firewall rule keeps drifting. The answer is good, the problem is solved in ten minutes, and nobody thinks about it again until a reviewer notices that the pasted plan contained a database password in a variable default. The password was already in the repository's history, so the secret was already exposed internally; what was new was that a third party now had it, and you have no document that says whether that was allowed.

Most platform teams meet assistants this way: no decision, then an incident-shaped surprise, then a rushed rule. This note is about writing the rule on purpose. [[ai/ai-generated-code-policy-and-provenance]] is the template for code ownership and review evidence, and [[ai/ai-coding-assistant-admin-controls]] covers the settings a tool admin can turn. What sits between them, and what this note covers, is the team-level policy: which data may go where, who reviews what, and how to introduce the rules to engineers who are already using the tools.

> [!warning] Not legal or HR advice
> Licensing, intellectual property, data protection and employment questions depend on your jurisdiction, your contracts and your vendor's terms. This note is general engineering guidance. Have counsel and, for anything about monitoring or disciplining staff, HR and your works council or equivalent review the final text. Vendor terms and product settings change, so read the current ones before relying on any claim about retention or training.

> [!info] Scope and what is not verified
> The team and its story are invented and illustrative, not a measured case. I did not check any vendor's current data-handling terms, any court or regulator position on generated code, or any product setting while writing this; where a section depends on one, it says so. The shell script was run against synthetic input on one Linux machine and was not tested on macOS. No tool is assumed.

## Why a ban and a free-for-all fail in the same way

Both fail because they take the decision away from the people who see the risk. A ban sounds safe, but the tools are a browser tab away, so use moves to personal accounts and phones where you can see nothing and have no settings. A free-for-all sounds modern, but it leaves each engineer to guess where the line is, and the guesses differ most for exactly the material that matters: logs, state files, incident chat.

A policy that works has to do three things at once. It has to be short enough to remember, specific enough that someone can apply it at 2am, and backed by something that makes the safe path the easy one: an approved tool with sensible settings, a check that runs before paste or before commit, and a review step that already exists. If the document needs a lawyer to read it, people will route around it.

## From a pasted plan to a working policy in a month

A platform group of seven engineers runs shared Kubernetes clusters and the Terraform behind them for a mid-sized company. Nobody had written anything about assistants. Four people used one regularly, two tried it now and then, and one avoided it on principle.

### Week 1: the discovery and the reflex

The paste was found in a merge request discussion, not in any tool log, because the engineer had quoted the assistant's answer in a comment and the quoted answer repeated the variable name. The team lead, who had been meaning to write something for months, felt the reflex rise at once: block the tool on the corporate network until there is a policy.

She did not, and the reasoning is worth keeping. A network block would have been visible within a day as a drop in the one thing she wanted to preserve, which was engineers telling her when something went wrong. Two of the four regular users would simply switch to a phone. And she did not yet know what had been sent, by whom, or under which account, so a block would have been a decision made on a guess.

What she did instead was spend a day finding out. She asked the engineer privately and without blame what had been pasted and from where. She asked the others, as a team question and not an accusation, what they had pasted in the last month, and offered to take the answer anonymously through a form if they preferred. Two wrote that they had pasted production log excerpts, one had pasted a Helm values file with an internal registry hostname and one had pasted nothing sensitive that they knew of. Apart from the password in the variable default, nobody had pasted anything that was obviously a live credential. That password was rotated that afternoon through the normal process, with the history cleaned afterwards as a separate task.

Two things went badly. The form was sent from the lead's own account, so "anonymous" was not true for anyone who thought about it, and one engineer said later that it made him hesitate. And the day of fact-finding ran into a second day because the lead tried to read the vendor's data terms before talking to anyone. She is not a lawyer, the terms were long, and she came out knowing little more than at the start. The fix is to send the terms to whoever owns vendor review early, in parallel, and to use the first day on the humans.

### Week 1, later: deciding what the policy is for

Before writing a rule she wrote one sentence on a whiteboard: the policy exists so that engineers can use assistants for most of their work without anyone having to think about where the data goes, and so that the few things that must never be pasted are unmistakable. The sentence turned out to carry weight. When a proposed rule did not serve it, such as a flat prohibition on pasting any stack trace, it was dropped or narrowed.

She then separated three questions that had been arriving as one. What may go into the tool, which is a data question. What comes out of the tool and how it is trusted, which is a review question. And what is recorded about use, which is a logging question. Licensing sat awkwardly across the second and third, and she gave it a short section of its own.

### Week 2: data tiers and the first draft

For data she borrowed the company's existing classification instead of inventing a second scheme ([[standards/data-classification-and-handling-standard]]) and mapped each class to one of three answers for assistants: allowed anywhere, allowed only in the approved tool, never. Two arguments came up. One engineer wanted log excerpts treated as allowed, since most are boring. Another pointed out that a log line from an authentication service is rarely boring. They settled on logs being allowed in the approved tool only after redaction, with the redaction step being something the tool does for you ([[ai/redacting-sensitive-data-before-llm-calls]]) and not something you remember to do.

The first draft ran to four pages and nobody read it. The second draft was one page of rules and one page of reasons, and the reasons page was where people argued, which is where the arguing belonged.

### Week 3: the pilot and the review problem

She piloted with the four regular users and the sceptic, because the sceptic's objections were the ones the rest would raise later. Two parts changed during the pilot.

The first was review. Generated Terraform had been reviewed like any other change, and a reviewer admitted that it was easier to approve: it looked tidy, the variable names were sensible and the diff was clean. A plausible diff lowers the reviewer's guard. The team added a short checklist for generated infrastructure code, below, and the rule that the author, not the reviewer, answers each line of it in the merge request.

The second was the check before paste. An approved tool does not stop someone using the wrong window. The team wrote the small script below, which scans text for secret-like patterns and internal hostnames and reports only rule names and line numbers. It is a safety net, not a guarantee, and the note that prints with a clean result says so.

### Week 4: rollout

She did not announce the policy by email. She walked through it in a team meeting, with the reasons page on screen, and asked for objections before anyone could be told it was final. One objection changed a rule: engineers on call wanted to be allowed to paste a trimmed incident log into the approved tool at night without waiting for a redaction run. The compromise was a break-glass rule with a plain condition: do it in the approved tool only, run the paste check first and remove anything it finds, remove customer identifiers and personal data by hand (the paste check does not detect them, and if you cannot, do not paste), note it in the incident channel, and review the use the next working day, with no blame attached ([[standards/blameless-postmortems]]). The break-glass note became the most useful data in the first quarter, because it showed which classes of material people most needed to paste, which then drove the redaction work.

What went wrong in the rollout was timing. The policy went live on a Monday, and the redaction check in the approved tool was not configured until the Thursday. For three days the policy said "redacted logs only" and the tool did not redact, so people either broke the rule or stopped using the tool. The fix is to ship the enabling control first and the rule second, even if that means the rule starts a week later than planned.

## The policy, in six decisions

### What may be pasted

Define it by data class and by tool, and keep it to a table people can read at a glance. The idea is that the approved tool is the one for which someone has read the vendor's terms, set retention and training options as far as they can be set, and attached it to company single sign-on. Anything else is "other", and other tools get only public or synthetic material.

| Data class                                                                | Approved tool                    | Any other tool |
| ------------------------------------------------------------------------- | -------------------------------- | -------------- |
| Public docs, open-source code, your own public repositories               | Yes                              | Yes            |
| Internal code and config without secrets (Terraform modules, Helm charts) | Yes                              | No             |
| Logs, plans and traces, after redaction                                   | Yes                              | No             |
| Customer data, personal data, anything under a contractual restriction    | No, unless an owner signs it off | No             |
| Credentials, private keys, tokens, kubeconfigs, state files               | Never                            | Never          |

Two rows deserve a comment. State files are in the "never" row because they routinely hold secrets in plain text even when nobody meant them to, which [[patterns/secrets-out-of-terraform-state]] explains. And the customer-data row is not a ban but a route: someone with authority can say yes for a specific purpose, in writing, so that the answer is "ask" instead of "no".

Check each tool's real data terms before you fill the "approved" column: whether prompts are retained, for how long, whether they are used for training by default, and where they are processed. Those vary by vendor and by plan, change over time, and are exactly the facts this note did not verify. [[ai/model-data-use-contract-review]] gives a way to read them.

### Review of generated infrastructure code

The principle from [[ai/ai-generated-code-policy-and-provenance]] holds: the human who submits the change owns it. Infrastructure adds two problems. The blast radius is larger, since one wrong line can open a network or widen an IAM binding. And the failure is quiet, since a resource that plans cleanly can still be wrong. So the rule is: generated infrastructure code gets the normal review plus the checklist, and the plan output, not just the diff, is what the reviewer reads. Policy checks in CI ([[patterns/terraform-plan-policy-checks]]) catch the mechanical part, and the human reads for intent. Your usual [[standards/code-review]] practice still applies on top.

### Secrets

Three layers, in the order they help. Prevent, by keeping secrets out of the places people copy from: no defaults in variable files, no state in chat. Detect, with the secret scanning already in the pipeline and in a pre-commit hook ([[patterns/secret-scanning-pre-commit-and-ci]]), and with the paste check below for text that never reaches a commit. Respond, with a rule that anyone who realises they pasted a credential says so at once and rotates it, and that saying so is never penalised. The third layer is the one that fails first: if the first report brings a reprimand, the second one never comes.

### Licensing and provenance

Treat this as an open question to be answered by the right people and not as something the team resolves. Engineers can do three practical things. Follow the dependency and licence checks that already exist for any new library ([[compliance/open-source-license-compliance]]). Be suspicious of large generated blocks that look lifted from somewhere, and rewrite or cite rather than commit them. And ask counsel, once, whether your contracts with customers or your own open-source activity say anything about generated code, and write the answer down. Whether generated output carries copyright, or whether a vendor indemnifies you, depends on the law and the contract, and I did not check either.

### Logging and monitoring

Decide what you will record before someone records everything. There are two quite different goals. One is audit: who has a seat, which tool, which settings, and whether the approved tool is actually the one in use. The other is surveillance of prompt content, which is far more intrusive, can itself capture the sensitive material you are trying to keep out, and is a matter for HR and legal and possibly employee representatives before it is switched on.

A reasonable default is to log metadata and leave content alone: seat assignment, tool and version, policy settings, and if you run a gateway, request counts and which data-class tag was declared ([[ai/ai-gateway-architecture-and-policy]]). Keep content logging for specific, written, time-limited reasons and apply [[ai/agent-session-transcript-handling]] when you do. Say in the policy exactly what is logged and who can read it, because people tolerate monitoring they were told about much better than monitoring they discovered.

### Exceptions and ownership

Name one owner for the policy, one place to ask questions and one route for exceptions ([[compliance/policy-exception-and-waiver-process]]). An exception has an owner, a reason, a scope and an end date. Put a review date on the whole policy, because the tools and the terms will move under it.

## A rollout that survives contact with the team

Order matters more than wording. A sequence that follows from the case:

1. Find out what is happening now, without blame, and rotate whatever needs rotating.
2. Choose the approved tool and configure its settings, with someone else reviewing the vendor terms in parallel.
3. Build the enabling controls: single sign-on, redaction if the tool offers it, the paste check, the checklist in the merge request template.
4. Draft the one-page rules and the reasons page, pilot with a mix that includes the sceptic, and change the policy in response.
5. Announce in person, with the reasons, and take objections before declaring it final.
6. Turn the rule on only when the controls are on.
7. Review after a month using the break-glass notes and near-miss reports, then every quarter.

If you are bringing in more teams than your own, treat it as an adoption problem, with the same dynamics as any platform change ([[platform-adoption-when-teams-resist]]) and the safety conditions in [[psychological-safety-in-platform-teams]]. A security champion in each team ([[security-champions-programme]]) is a good route for questions that are not worth escalating. Wider communication follows [[stakeholder-communication]].

## When a lighter touch is enough

Not every team needs all of this. A group of three that works only on public open-source code and uses assistants on that code needs perhaps the secrets rule and the review checklist, and nothing about tiers. A team with a regulated customer base needs more, including written sign-off on every approved tool, and should probably start from [[compliance/ai-services-control-mapping]]. And if your company already has an organisation-wide assistant policy, extend it with team-specific rules instead of writing a competing one.

## Artefacts to adapt

### One-page policy

```markdown title="assistant-policy.md"
# AI assistants in the platform team

Owner: <name>. Questions: <channel>. Exceptions: <route>. Review: <date>.

## Why this exists

So that we can use assistants for most of our work without thinking about
where data goes, and so that the few things that must never be pasted are
unmistakable.

## Rules

1. Use only the approved tool: <tool, account type>. Everything else gets
   public or synthetic material only.
2. Never paste credentials, private keys, tokens, kubeconfigs or state files.
   Anywhere. Ever.
3. Internal code and config: approved tool only. Logs and plans: approved
   tool only, after redaction.
4. Customer or personal data: not without a written sign-off from <owner>.
5. You own what you commit. Generated infrastructure code goes through normal
   review plus the checklist, and you answer it in the merge request.
6. A model is never an approver, and a test written by the model that wrote the
   code is not evidence until a human has read it.
7. New dependencies suggested by an assistant go through the usual licence
   and security checks, with no shortcut.
8. If you paste something you should not have, say so in <channel> straight
   away and rotate it. Nobody is blamed for reporting.
9. On call, you may paste a trimmed incident log in the approved tool without
   redaction. Run paste-check first and remove anything it finds. Rules 2 and 4
   still apply: remove customer identifiers and personal data (names, emails,
   account IDs) by hand, because paste-check does not detect personal data, and
   if you cannot, do not paste. Note it in the incident channel, and we review
   it next working day.

## What we record

Seat assignments, tool settings and, if used, gateway request metadata.
We do not read prompt content as a matter of routine. Any change to this
needs a written reason, a time limit and an announcement.
```

### Checklist for generated infrastructure code

```markdown title="merge-request-checklist.md"
Answer each line in the merge request. "Not applicable" is a valid answer.

- [ ] I read the plan output, not only the diff, and can explain each
      resource it creates, changes or destroys.
- [ ] No new 0.0.0.0/0, wildcard IAM action or wildcard resource, and no
      role broader than the one it replaces.
- [ ] No secret, token or key in the code, variable defaults, outputs or
      examples. Outputs that carry sensitive values are marked sensitive.
- [ ] Provider and module versions are pinned and exist. I checked each name
      and argument against the provider documentation, because assistants
      sometimes invent plausible ones.
- [ ] Defaults I did not choose (regions, retention, deletion protection,
      logging) have been looked at on purpose.
- [ ] Anything copied in at length was rewritten or its licence checked.
- [ ] A second reviewer from the owning team saw changes to IAM, network or
      admission policy.
```

### Paste check script

Save it as `paste-check.sh`, make it executable and run it with bash. It reads a file or stdin, prints only rule names and line numbers, and exits 1 on findings. The rules are a starting set and will miss things, so a clean result is not proof.

```bash title="paste-check.sh"
#!/usr/bin/env bash
# paste-check.sh: scan text for secret-like content before it goes into an assistant.
# Prints rule names and line numbers only, never the matched text.
set -Eeuo pipefail

usage() {
  cat <<'USAGE'
Usage: paste-check.sh [--internal-domain DOMAIN] [FILE]
Reads FILE, or stdin when FILE is omitted. Exit 0 clean, 1 findings, 2 usage error.
USAGE
}

domain=""
file=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    -h|--help) usage; exit 0 ;;
    --internal-domain)
      [[ $# -ge 2 ]] || { echo "error: --internal-domain needs a value" >&2; exit 2; }
      domain="$2"; shift 2 ;;
    -*) echo "error: unknown option $1" >&2; usage >&2; exit 2 ;;
    *) [[ -z "$file" ]] || { echo "error: one input only" >&2; exit 2; }
       file="$1"; shift ;;
  esac
done

if [[ -n "$file" && ! -r "$file" ]]; then
  echo "error: cannot read $file" >&2
  exit 2
fi

# name|extended regex
rules=(
  'private-key-block|-----BEGIN [A-Z ]*PRIVATE KEY-----'
  'cloud-access-key-id|AKIA[0-9A-Z]{16}'
  'gitlab-token|glpat-[0-9A-Za-z_-]{20}'
  'github-token|gh[pousr]_[0-9A-Za-z]{36}'
  'bearer-header|[Aa]uthorization:[[:space:]]*[Bb]earer[[:space:]]+[A-Za-z0-9._~+/=-]{16,}'
  'secret-assignment|([Pp][Aa][Ss][Ss][Ww][Oo][Rr][Dd]|[Pp][Aa][Ss][Ss][Ww][Dd]|[Ss][Ee][Cc][Rr][Ee][Tt]|[Tt][Oo][Kk][Ee][Nn]|[Aa][Pp][Ii][-_]?[Kk][Ee][Yy])[[:space:]]*[:=][[:space:]]*["'"'"']?[^[:space:]"'"'"']{8,}'
  'kubeconfig-data|(client-key-data|client-certificate-data|certificate-authority-data):[[:space:]]*[A-Za-z0-9+/=]{20,}'
  'private-ipv4|(^|[^0-9.])(10\.[0-9]{1,3}|192\.168|172\.(1[6-9]|2[0-9]|3[01]))\.[0-9]{1,3}\.[0-9]{1,3}([^0-9]|$)'
)
if [[ -n "$domain" ]]; then
  esc="${domain//./\\.}"
  rules+=("internal-hostname|[A-Za-z0-9-]+\\.${esc}")
fi

input="$(mktemp)"
trap 'rm -f -- "$input"' EXIT
if [[ -n "$file" ]]; then cat -- "$file" >"$input"; else cat >"$input"; fi

found=0
for rule in "${rules[@]}"; do
  name="${rule%%|*}"
  re="${rule#*|}"
  lines="$({ grep -nE -e "$re" "$input" || true; } | cut -d: -f1 | paste -sd, -)"
  if [[ -n "$lines" ]]; then
    echo "FOUND ${name}: line(s) ${lines}"
    found=1
  fi
done

if [[ "$found" -eq 1 ]]; then
  echo "Do not paste this. Redact it, or use synthetic values." >&2
  exit 1
fi
echo "No findings. This does not prove the text is safe to paste."
```

### Exercise: prove the check works, and see what it misses

This builds a fixture from fragments, so the note and your shell history never hold a complete fake key. It uses a guarded temporary directory. Run it from the directory holding `paste-check.sh`; the block is wrapped in a subshell so a failure cannot close your terminal.

```bash
(
d="$(mktemp -d)" || exit 1
[[ -n "$d" && -d "$d" ]] || { echo "no temp dir" >&2; exit 1; }

{
  echo 'resource "google_sql_user" "app" {'
  echo '  name = "app"'
  printf '  password = "%s"\n' "example-only-value"
  echo '}'
  echo 'host = db1.corp.example.com'
  echo 'cidr = 10.20.0.0/16 and a node at 10.20.3.4'
  printf 'key AK%s\n' "IA0123456789ABCDEF"
} > "$d/with-findings.tf"

printf 'resource "google_storage_bucket" "demo" {\n  name = "demo"\n}\n' > "$d/clean.tf"

bash paste-check.sh --internal-domain corp.example.com "$d/with-findings.tf"; echo "exit=$?"
bash paste-check.sh < "$d/clean.tf"; echo "exit=$?"
bash paste-check.sh --bogus; echo "exit=$?"

rm -rf -- "$d"
)
```

Expected output, in this order:

```text
FOUND cloud-access-key-id: line(s) 7
FOUND secret-assignment: line(s) 3
FOUND private-ipv4: line(s) 6
FOUND internal-hostname: line(s) 5
Do not paste this. Redact it, or use synthetic values.
exit=1
No findings. This does not prove the text is safe to paste.
exit=0
error: unknown option --bogus
Usage: paste-check.sh [--internal-domain DOMAIN] [FILE]
Reads FILE, or stdin when FILE is omitted. Exit 0 clean, 1 findings, 2 usage error.
exit=2
```

Then think about what it would not catch: a password written as prose ("the password is the street name plus the year"), a base64 blob with no label, customer names in a log line. Add one rule for something your team really pastes, and decide whether the check belongs in a shell alias, an editor hook or the gateway. The point of the exercise is to feel the limit of pattern matching, which is why the policy also needs the human rules.

## Common mistakes

- Banning the tools without a way to see whether the ban is working, which pushes use to personal devices.
- Publishing the rules before the controls that make them followable are switched on.
- Writing a long policy nobody reads, and not a short one with a reasons page.
- Calling a form anonymous when it is sent from, or traceable to, a named account.
- Reading vendor terms alone and treating the result as settled, when someone who owns vendor review should confirm them.
- Reviewing generated infrastructure code from the diff alone.
- Logging prompt content by default, which can capture the secrets you were trying to keep out and changes how people feel about the team.
- Penalising the first person who reports a paste, and so losing every later report.
- Treating licensing and copyright as solved by an engineer's judgement, instead of asking counsel once.
- Having no owner, no exception route and no review date.

## Sources

- Vendor data-handling terms and product documentation for your chosen tool: read the current versions, as this note did not.
- Your own classification standard and incident process, linked above.

## Related

- [[ai/ai-generated-code-policy-and-provenance]]
- [[ai/ai-coding-assistant-admin-controls]]
- [[ai/redacting-sensitive-data-before-llm-calls]]
- [[ai/model-data-use-contract-review]]
- [[ai/agent-session-transcript-handling]]
- [[ai/ai-gateway-architecture-and-policy]]
- [[standards/data-classification-and-handling-standard]]
- [[standards/code-review]]
- [[compliance/ai-services-control-mapping]]
- [[patterns/secret-scanning-pre-commit-and-ci]]
- [[patterns/terraform-plan-policy-checks]]
- [[compliance/open-source-license-compliance]]
- [[compliance/policy-exception-and-waiver-process]]
- [[platform-adoption-when-teams-resist]]
- [[psychological-safety-in-platform-teams]]
- [[security-champions-programme]]
- [[stakeholder-communication]]
