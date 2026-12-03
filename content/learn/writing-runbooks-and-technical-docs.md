---
title: "Career 04: Writing runbooks and technical docs a stranger can follow"
description: Write a runbook that a tired engineer who has never seen the system can follow at night, test it with someone else and keep it linked to its alert.
type: guide
tags:
  - learning
  - career
  - incident-management
  - on-call
  - kubernetes
created: 2026-12-02
modified: 2026-12-03
draft: false
---

> [!info] Level: junior-middle | Time: about 3 h | You need: [[learn/first-prometheus-alert|Observability 03: Your first Prometheus alert, written and tested]] and [[learn/on-call-incidents-and-postmortems|Incidents 02: Your first on-call shift, incidents and blameless postmortems]] | Lab: Lab A (a Linux shell) and Lab B (the kind cluster `lab`) from [[learn/lab-setup|Start 01: Set up your lab]]

An alert wakes someone at night. That person may be new, may have never touched this service and is probably tired. The runbook is the only thing between them and a long guess. Most runbooks fail not because the author did not know the system, but because the author knew it so well that the steps skipped everything that felt obvious.

This lesson teaches you to write for the stranger: one action per step, the exact command, the output to expect and a way out when it goes wrong. You will write one runbook for a stuck Kubernetes rollout, break a Deployment on purpose, follow your own runbook, and then test it the only way that counts: with someone who did not write it.

> [!note] About the image used here
> The exercises reuse the image `nginxinc/nginx-unprivileged:1.27-alpine` that Kubernetes 02 uses. The tag, the port it listens on and the fact that it exists were not checked on the day of writing. Read the image's page on Docker Hub, and if the tag is gone, pick another existing tag of the same image.

## What you will learn

- Who the reader of a runbook is, and why that changes how you write it.
- The sections a runbook needs, in the order a responder uses them.
- How to write steps with one action, the exact command and the expected output.
- How a runbook stays linked to the alert it belongs to through `runbook_url`.
- How to test a runbook with a dry run by someone else, and how to keep it current.
- What must never appear in a document: secrets and internal hostnames.

## The reader is a stranger

03:00, and the pager has gone off. In this invented scene the engineer has a laptop on the sofa, terminal on one half of the screen, runbook on the other. She knows `kubectl` and `git` well enough, but she has never seen this service, does not know why the Deployment is called what it is, and has no patience for the history of the project. The first step she reads says "restart the worker in the usual place". She stops. Which worker, and where is the usual place?

Write for that person. Put the action first, and keep background to a short purpose line or a link rather than a page in front of step 1. Do not rely on context she cannot have: name the cluster, the namespace and the Deployment in the command itself. And say what done looks like, because a step with no expected result leaves the reader unsure whether to carry on.

## The structure of a runbook

Use the same sections every time, so a responder who has read one runbook can find things in the next. The order follows the order of use.

1. Purpose and the alert it belongs to: one or two sentences, and the exact alert name.
2. Preconditions and access: what the reader needs before starting, such as which cluster context, which role and which tools. Say how to get access, never include the credentials themselves.
3. Confirm the problem: commands that show whether the alert is real and how bad it is. Many alerts are brief or already recovered, and it is kind to let the reader find that out in two minutes rather than twenty.
4. Steps: the fix, one action at a time, each with a command and its expected output.
5. Verify the fix: how to prove the problem has gone, with a command and a result, not "looks fine".
6. Rollback: how to undo what the steps did if they made things worse.
7. Escalate: who to call next and when to stop trying, as a time limit or a symptom, and the on-call rota to use.
8. Owner and last tested date: who maintains the page and when someone last followed it end to end.

[[standards/alert-and-runbook-standard]] is the team standard behind this list; read it before you write a runbook for a real service.

> [!tip] A good step reads like this
> Run one command, then say what you should see. If the output differs, say what to do instead. A step with "check that everything is healthy" is not a step.

## One action per step, with output

Compare two ways of writing the same instruction.

A weak step:

```text
Check the rollout and fix it if it is stuck.
```

A step a stranger can follow:

````text
3. Check whether the rollout finished.

   ```bash
   kubectl rollout status deployment/web --timeout=60s
   ```

   Expected when healthy: `deployment "web" successfully rolled out`.
   If it times out, go to step 4.
````

The second version names the command, gives a time limit so the reader is not left waiting, states the healthy result and points to the next step. In a real runbook the output should be real output from your system, pasted when you tested it. In this lesson the shown output is illustrative, because it differs per machine.

## The runbook lives next to the alert

A runbook nobody can find is a document, not a runbook. In Prometheus, put the link in the alert's annotations so it arrives with the page. The convention of a `runbook_url` annotation is described in [[standards/alert-and-runbook-standard]]; the alerting rules documentation (see Sources) describes annotations in general.

```yaml title="web-alerts.yaml"
groups:
  - name: web
    rules:
      - alert: WebRolloutStuck
        expr: kube_deployment_status_replicas_unavailable{deployment="web"} > 0
        for: 10m
        labels:
          severity: ticket
        annotations:
          summary: The web Deployment has had unavailable replicas for 10 minutes.
          runbook_url: https://runbooks.example.com/web-rollout-stuck
```

The metric above comes from kube-state-metrics, which this lab does not install, so treat the rule as a file to write, not to load. What matters here is the annotation. One runbook per alert, named the same way, makes the URL predictable.

## Test it with a dry run by someone else

The author cannot test a runbook, because the author fills in the gaps without noticing. The test is a dry run: someone else follows only the page, in a safe environment, while you watch and say nothing. Every place they stop, guess or ask a question is a defect in the runbook, not in the person. Fix the page, then run it again.

If nobody is free, a weaker version is to leave the page for a day or two and then follow it closed-book, without opening any other note. You will still know too much, so treat a clean pass with some suspicion.

## Keeping it current

A wrong runbook is worse than none, because it is trusted. Three habits keep it right. Update it in the change that breaks it: if a pull request renames a Deployment or moves a namespace, the same pull request edits the runbook. Update it after every incident that used it, by asking in the [[learn/on-call-incidents-and-postmortems|postmortem]] what the runbook got wrong and turning the answer into an action item. And record the date and the person who last tested it. An old date is an honest signal; a missing date is a guess.

## No secrets, no internal hostnames

Documents get copied into tickets, chat and wikis, and they outlive the people who wrote them. In a runbook, name where a credential is kept and how to get access, never the credential itself. Use example domains and the documentation address ranges 192.0.2.0/24, 198.51.100.0/24 and 203.0.113.0/24 in anything that might be shared outside the team. Keep internal hostnames, customer names and account identifiers out of public or widely shared pages, and check your organisation's rules for what counts as internal.

Exercise 6 turns this into a check you can run.

## Design docs, briefly

A runbook answers "what do I do now?". A design doc answers "what are we going to build and why?". They are different documents with different readers. The short design doc template, with context, options, decision and rollback, is in [[learn/becoming-a-middle-devops-engineer#A short design doc|Career 01: A short design doc]]; use that rather than inventing another one. What the two share is the habit of writing for a reader who was not in the room.

## Hands-on exercises

Run these in Lab A, except exercise 3, which uses Lab B (the kind cluster `lab`). All shown output is illustrative.

1. **Create the runbook skeleton.**

   ```bash
   mkdir -p ~/lab-notes/runbooks
   cat > ~/lab-notes/runbooks/web-rollout-stuck.md <<'EOF'
   # Runbook: web rollout stuck

   ## Purpose and alert
   TODO: one or two sentences, and the alert name (WebRolloutStuck).

   ## Preconditions and access
   TODO: cluster context, role and tools needed. No credentials.

   ## Confirm the problem
   TODO: commands that show whether the alert is real.

   ## Steps
   TODO: one action per step, with the command and expected output.

   ## Verify the fix
   TODO: a command and the result that proves it is fixed.

   ## Rollback
   TODO: how to undo the steps above.

   ## Escalate
   TODO: who to call, and after how long.

   ## Owner and last tested
   TODO: owner and the date someone last followed this end to end.
   EOF
   grep -c '^## ' ~/lab-notes/runbooks/web-rollout-stuck.md
   ```

   Expected: `8`.
   If you see something else: a different number means a heading was lost when you pasted. Delete the file and run the whole block again. If the shell reports an unexpected end of file, the closing `EOF` must be at the start of a line with nothing before it. On macOS the commands are the same in zsh; on Windows, run them in Git Bash or WSL.

2. **Check the headings with a loop.**

   ```bash
   f=~/lab-notes/runbooks/web-rollout-stuck.md
   for h in "## Purpose and alert" "## Preconditions and access" "## Confirm the problem" "## Steps" "## Verify the fix" "## Rollback" "## Escalate" "## Owner and last tested"; do
     grep -qxF "$h" "$f" || echo "missing: $h"
   done
   ```

   Expected: no output.
   If you see something else: a line `missing: <heading>` names the heading that is absent or spelled differently. `-x` needs the whole line to match, so a trailing space also counts as missing. Remove one heading from the file on purpose, run the loop again and confirm it reports exactly that heading, then put it back.

3. **Break a Deployment and follow the runbook.** First confirm the context, then create the Deployment with the pinned image.

   ```bash
   [ "$(kubectl config current-context)" = kind-lab ] || echo "WARNING: current context is not kind-lab; every command below still pins --context kind-lab" >&2
   kubectl config current-context
   kubectl --context kind-lab create deployment web --image=nginxinc/nginx-unprivileged:1.27-alpine --port=8080
   kubectl --context kind-lab rollout status deployment/web --timeout=60s
   ```

   Expected: `kind-lab`, then `deployment.apps/web created`, then `deployment "web" successfully rolled out`.
   If you see something else: a different context means you are on another cluster; check `kubectl config get-contexts` and keep going only if `kind-lab` is listed. Every command here pins `--context kind-lab`, so you do not need to switch your current context. If the Pod stays in `ImagePullBackOff`, the tag was not found or the cluster cannot pull; pick another existing tag.

   Now break it with a tag that does not exist. The `'*='` form sets the image on every container, so you do not need the container's name.

   ```bash
   kubectl --context kind-lab set image deployment/web '*=nginxinc/nginx-unprivileged:no-such-tag'
   kubectl --context kind-lab rollout status deployment/web --timeout=60s
   ```

   Expected (illustrative): a waiting message, then after about 60 seconds an error that the wait timed out, and a non-zero exit status.

   ```text
   Waiting for deployment "web" rollout to finish: 1 old replicas are pending termination...
   error: timed out waiting for the condition
   ```

   If you see something else: if it says `successfully rolled out`, the image was not changed; read the output of `kubectl set image` for an error. Wording differs between kubectl versions.

   Follow the runbook steps. Confirm the cause, undo and verify:

   ```bash
   kubectl --context kind-lab get pods
   kubectl --context kind-lab rollout undo deployment/web
   kubectl --context kind-lab rollout status deployment/web --timeout=60s
   ```

   Expected (illustrative): the first command lists one Pod that is `Running` (the old one) and one in `ImagePullBackOff` or `ErrImagePull`; after the undo, `deployment "web" successfully rolled out`.
   If you see something else: `ErrImagePull` and `ImagePullBackOff` are the same failure at different moments, so either is expected. If `kubectl rollout undo` says there is nothing to roll back to, the Deployment has only one revision; check `kubectl rollout history deployment/web`.

   Paste each command and its real output into the Steps, Confirm and Verify sections of your runbook, and fill in Rollback from what you just did. Then clean up:

   ```bash
   kubectl --context kind-lab delete deployment web
   ```

   Expected: `deployment.apps "web" deleted`.
   If you see something else: `NotFound` means it is already gone, which is fine.

4. **The stranger test.** Ask a colleague, or yourself after a day with no other notes open, to follow only the runbook while you watch. They run the same break command from your instructions, not from memory. Write down every place they hesitated, guessed or asked, in a file:

   ```bash
   printf 'step\twhere they guessed\tfix to the runbook\n' > ~/lab-notes/runbooks/stranger-test.tsv
   cat ~/lab-notes/runbooks/stranger-test.tsv
   ```

   Expected: the header line. Then add one row per gap, edit the runbook for each, and run the test again until a pass needs no questions.
   If you see something else: if nothing needed fixing, the reader probably knew the system. Pick someone less familiar, or leave it for a few days.

5. **Link the runbook from an alert.** Create the rule file from the example in this lesson, then confirm the annotation is present.

   ```bash
   cat > ~/lab-notes/runbooks/web-alerts.yaml <<'EOF'
   groups:
     - name: web
       rules:
         - alert: WebRolloutStuck
           expr: kube_deployment_status_replicas_unavailable{deployment="web"} > 0
           for: 10m
           labels:
             severity: ticket
           annotations:
             summary: The web Deployment has had unavailable replicas for 10 minutes.
             runbook_url: https://runbooks.example.com/web-rollout-stuck
   EOF
   grep -n 'runbook_url' ~/lab-notes/runbooks/web-alerts.yaml
   ```

   Expected: one line ending in `https://runbooks.example.com/web-rollout-stuck`, with a line number in front.
   If you see something else: no output means the annotation is missing or misspelled. If the YAML is mis-indented, `promtool check rules` (part of Prometheus, if you have it installed) would reject the file; the lesson does not require it.

6. **Check for secrets and internal hostnames.**

   ```bash
   cd ~/lab-notes/runbooks
   grep -nEi 'password|passwd|secret|token|api[_-]?key|BEGIN [A-Z ]*PRIVATE KEY' web-rollout-stuck.md
   grep -oE 'https?://[^/ )]+' web-rollout-stuck.md | grep -v 'example\.com'
   ```

   Expected: no output from either command.
   If you see something else: a match from the first command is a word that looks like a secret; check whether it is only a mention of where a credential is kept or a real value, and remove any real value. A match from the second is a hostname that is not an example domain; replace it with `example.com` or remove it. `grep` exits with status 1 when it finds nothing, which is the good result here. These patterns are a starting point, not a scanner; for repositories, see [[patterns/secret-scanning-pre-commit-and-ci]].

## Common mistakes

- Writing for yourself. You skip what feels obvious, and the obvious part is what the stranger lacks. Run the stranger test and treat every question as a bug.
- Steps with no expected output. The reader cannot tell a success from a silent failure, so paste real output after each command.
- Several actions in one step. A failure in the middle leaves the reader unsure where they are. One action, one result.
- A runbook not linked from the alert. The responder ends up searching a wiki at 03:00, so set `runbook_url` in the alert.
- No rollback or escalation section. The reader keeps trying when they should stop and call someone. Write both, with a time limit for the escalation.
- Real secrets or hostnames in the page. Documents get copied and indexed, so describe where credentials live and use example domains.
- No date or owner. Nobody knows whether to trust the page, so record who last tested it and when.

## Check your understanding

1. Who is the reader of a runbook, and how does that change what you write?
2. Name the sections of a runbook, in order.
3. Why should every step name the command and its expected output?
4. How does a runbook stay attached to its alert?
5. Why can the author not test their own runbook?
6. What should and should not appear about credentials in a runbook?

> [!question]- Answers
>
> 1. A tired engineer, probably paged at night, who knows the general tools but not this system. So write the action first, name everything in the command and state what done looks like.
> 2. Purpose and alert; preconditions and access; confirm the problem; steps; verify the fix; rollback; escalate; owner and last tested date.
> 3. The command removes guessing, and the expected output tells the reader whether to continue, stop or take another branch.
> 4. Through the `runbook_url` annotation on the alert rule, so the link arrives with the page.
> 5. The author fills in missing context without noticing. Someone else, following only the page, shows where it is incomplete.
> 6. Say where the credential is kept and how to request access. Never include the value, and never real internal hostnames in shared pages.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/reading-official-docs-release-notes-and-source|Career 03: Reading official docs, release notes and source for the version you run]]. Next optional lesson: [[learn/giving-a-tech-talk-or-demo|Career 05: Giving a technical talk or an internal demo]].

Senior reading: [[standards/alert-and-runbook-standard]] for what every alert and runbook must carry, [[runbooks/incident-response]] for a full runbook in the house style, [[management/docs-ownership-and-documentation-culture]] for who owns documentation on a team, and [[management/bus-factor-and-knowledge-transfer]] for why written procedures matter when people leave. Back to [[learn/index|the learning path]].

## Sources

- Prometheus documentation, alerting rules (https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/): the rule file format and annotations. Not checked against a specific version.
- Kubernetes documentation, `kubectl rollout` reference (https://kubernetes.io/docs/reference/kubectl/generated/kubectl_rollout/): `rollout status` and `rollout undo`. Not checked against a specific version.
- Google, _Site Reliability Engineering_ (O'Reilly, 2016), the chapters on being on call and on emergency response (https://sre.google/sre-book/table-of-contents/): the practice of playbooks and on-call work.

Not verified: the commands were not run for this page, the outputs are illustrative and the links were not re-checked on 2026-12-02.
