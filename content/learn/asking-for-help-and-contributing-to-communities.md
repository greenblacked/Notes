---
title: "Career 06: Asking for help and contributing to open source"
description: Search first, ask a question that can be answered, keep secrets out of public issues and make a first contribution with a sign-off, without leaking anything.
type: guide
tags:
  - learning
  - career
  - security
  - kubernetes
created: 2026-12-02
modified: 2026-12-03
draft: false
---

> [!info] Level: junior | Time: about 3 h | You need: [[learn/troubleshooting-method|Incidents 01: A troubleshooting method: hypothesis, narrow down, verify]] and [[learn/git-mental-model-and-daily-workflow|Git 01: The mental model and the daily workflow]] | Lab: Lab A (a Linux shell) and Lab B (the kind cluster `lab`) from [[learn/lab-setup|Start 01: Set up your lab]]

Every engineer gets stuck, and most of the tools you use are open source projects maintained by people who answer questions in their spare time or as part of a job. A good question gets an answer in minutes. A vague one gets silence, or a polite request for the information you should have given the first time.

This lesson covers three habits: searching before you ask, writing a question that can be answered, and taking a first step into a project as a contributor. One risk runs through all three and catches careful people out: a public issue is public, and whatever you paste into it has to be treated as leaked.

## What you will learn

- How to search before you ask, using the documentation for your version and the project's issue tracker.
- What a good question contains, and how to build a minimal reproduction.
- Where to ask: your team first, then the project's own channels.
- What never to paste into a public issue, and what to do if you did.
- How a first contribution works: a docs fix, a reproduction or a test, and what a sign-off is.
- Why your employer's policy on open source contributions comes first.

## Search first

Spend a short, fixed amount of time searching before you ask anyone. It is not only politeness. Searching often answers the question outright, and even when it does not, it gives you the facts a good question needs.

Start with the documentation for the version you actually run. Pages change between versions, as [[learn/reading-official-docs-release-notes-and-source|Career 03]] shows, so check the version first and the page second. Then search the error text exactly: put the key part of the message in quotes and strip out paths, names and addresses that only exist in your environment. Next, search the project's issue tracker, open and closed. A surprising number of questions are already answered there, or turn out to be known bugs with a workaround in the comments.

Alongside all that, run your own troubleshooting loop. [[learn/troubleshooting-method|Incidents 01]] gives it: hypothesis, narrow down, verify. What comes out of that loop is exactly what goes into the question. Write down what you searched and what you found, because you will want it in a minute.

## A good question

Take a made-up Friday afternoon. A colleague posts "helm install fails, any ideas?" in a team channel and goes into a meeting. Three people read it and nobody answers, because nobody can tell which chart, which version, which error or which cluster. On Monday the same colleague rewrites it with the command they ran, the exact error text, the chart and Helm versions, and a six-line values file that still fails. Within ten minutes, someone spots a value that changed type between chart versions. Nothing about the problem changed over the weekend; the question did.

A question a stranger can answer without coming back to you has a few parts. It says what you are trying to do, in a sentence, because the better answer is sometimes a different approach to the goal rather than a fix for the failing command. It gives the versions of the tool, the platform and your operating system, since behaviour changes between them. It shows what you ran, exactly, as text that can be copied, and what you expected against what happened. And it says what you already tried and read, so nobody repeats it.

The strongest part is a minimal reproduction: the smallest file and commands that still show the problem, with nothing specific to your environment in them. Building one often shows you the answer before you post anything. Stack Overflow's guidance on minimal reproducible examples (see Sources) explains the idea well, and it applies just as much to issue trackers.

## Where to ask

Ask in order of closeness. Start with your team channel or a colleague: it is quick, private and has context. Use the same question format there; it helps colleagues too.

Then go to the project's documented channel. Many projects separate questions from bug reports, with a forum, a chat server or discussions for questions and the issue tracker for defects and feature requests. Read the project's `README`, its `CONTRIBUTING` file and its code of conduct first, and use the channel they point to. Projects differ, so check each one rather than assuming. Be patient, be polite and say thank you. Maintainers read many reports, and a clear one stands out.

> [!warning] Never paste secrets into a public issue
> A public issue, forum post or chat message can be read, copied and archived by anyone, and edits do not reliably remove what was there. Do not paste: tokens, keys, passwords, kubeconfigs, internal hostnames, customer data, or full unredacted logs. Logs often contain headers, addresses, identifiers and environment values you did not intend to share.
>
> Treat anything pasted publicly as leaked: rotate the credential, even if you deleted the post. The steps are in [[runbooks/leaked-credential-rotation]]. Then tell your security team.

## A first contribution

You do not need to write a feature to contribute, and for a first go you probably should not. The small things are genuinely useful: a documentation fix for a typo, an outdated command or a prerequisite you tripped over; a reproduction for an existing issue, or confirmation that it happens on your version; or a test for a bug that has none.

Then follow the project's process. Read `CONTRIBUTING` first, since it says how to propose a change, what style to use and what a good pull request looks like. The Kubernetes contributor guide and GitHub's guide to contributing to a project (see Sources) are two examples of the general flow.

Check what the project wants for legal sign-off, too. Some ask you to add a `Signed-off-by` line to each commit, which `git commit -s` does, certifying the Developer Certificate of Origin. Others require a contributor licence agreement (CLA) instead or as well. Read each project's own documentation and do not assume. Keep the change small and answer review comments politely; a small change gets reviewed faster, and a contributor who replies promptly gets remembered.

> [!warning] Check your employer's policy first
> Contributing code or documentation, even in your own time, may be covered by your employment contract or an open source policy, especially if the change relates to your work. Many employers have a process to approve it. Ask before you contribute, and never copy proprietary code or configuration into a public project.

## Hands-on exercises

Run these in Lab A, with Lab B (the kind cluster `lab`) for exercises 2 and 3. All shown output is illustrative.

1. **Write a question template.**

   ```bash
   mkdir -p ~/lab-notes/help
   cat > ~/lab-notes/help/question-template.md <<'EOF'
   ## Goal
   What I am trying to do, in one sentence.

   ## Versions
   Tool, platform and operating system versions (see versions.txt).

   ## What I ran
   The exact commands, as text.

   ## Expected versus actual
   Expected: ...
   Actual: ... (the exact error text, redacted)

   ## Minimal reproduction
   The smallest file and commands that still fail.

   ## What I already tried and read
   Searches, documentation pages and issues I looked at.

   ## Redaction check
   No secrets, tokens, kubeconfigs, internal hostnames or customer data.
   EOF
   grep -c '^## ' ~/lab-notes/help/question-template.md
   ```

   Expected: `7`.
   If you see something else: a different number means a heading was lost when you pasted. Run the whole block again. On macOS the commands are the same in zsh; on Windows, use Git Bash or WSL.

2. **Collect the versions.**

   ```bash
   {
     kubectl version
     kind version
     helm version --short
     terraform version || tofu version
   } > ~/lab-notes/help/versions.txt 2>&1
   # Connection errors can include the API server address: redact versions.txt before you share it.
   cat ~/lab-notes/help/versions.txt
   ```

   Expected (illustrative): the client and server versions of Kubernetes, the `kind` version, the Helm version and the Terraform or OpenTofu version, one block after another. The numbers are whatever you have installed; do not copy numbers from this page.
   If you see something else: `command not found` for a tool means it is not installed, or not on your `PATH`; note it as "not installed" in the file and carry on, because a missing tool is also a fact. If `kubectl version` reports it cannot reach the server, the cluster is not running or the context is wrong; check `kubectl config current-context` for `kind-lab`. The `||` falls back to `tofu` only when `terraform` fails.

3. **Build a minimal reproduction.** Write a Deployment whose selector does not match the template labels, which Kubernetes rejects.

   ```bash
   cat > ~/lab-notes/help/repro.yaml <<'EOF'
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: web
   spec:
     replicas: 1
     selector:
       matchLabels:
         app: web
     template:
       metadata:
         labels:
           app: not-web
       spec:
         containers:
           - name: web
             image: nginxinc/nginx-unprivileged:1.27-alpine
   EOF
   kubectl apply --dry-run=server -f ~/lab-notes/help/repro.yaml
   ```

   Expected (illustrative; the wording differs between versions): an error that the Deployment is invalid, saying that `spec.template.metadata.labels` does not match the selector, for example:

   ```text
   The Deployment "web" is invalid: spec.template.metadata.labels: Invalid value: map[string]string{"app":"not-web"}: `selector` does not match template `labels`
   ```

   Nothing is created, because a server-side dry run only validates. Now cut the file down to the smallest version that still fails: remove `replicas`, and try removing the image or the container name, running the dry run again each time. Keep only what the error needs.
   If you see something else: if it says `created (server dry run)`, the labels match; check that the selector says `web` and the template label says `not-web`. If the container is required by the API, you cannot remove it entirely; that is part of the lesson, and the smallest file that fails is the one you keep. A connection error means the cluster is not reachable; check `kubectl config current-context`.

4. **Redact a log.** Make a sample log with a hostname and an address, then replace them before sharing.

   ```bash
   cd ~/lab-notes/help
   printf 'connect to db01.corp.internal failed\nclient 198.18.0.7 retrying\nupstream at 10.1.2.3 timed out\n' > sample.log
   sed -E 's/[A-Za-z0-9.-]+\.corp\.internal/app.example.com/g; s/\b[0-9]{1,3}(\.[0-9]{1,3}){3}\b/192.0.2.10/g' sample.log > sample-redacted.log
   cat sample-redacted.log
   grep -nEi 'password|passwd|secret|token|api[_-]?key|BEGIN [A-Z ]*PRIVATE KEY' sample-redacted.log
   ```

   Expected: three lines with `app.example.com` and `192.0.2.10` in place of the original values, and no output from `grep`.
   If you see something else: on macOS, `sed -E` works, but `\b` is not supported by the BSD `sed`; if the addresses are not replaced, install GNU sed (`gsed`) or use `perl -pe` instead. On Windows, use Git Bash or WSL. The hostnames and addresses in this sample are made up for the exercise. Real redaction needs a human read as well: patterns will not catch everything, such as customer names or tokens in unusual formats.

5. **Make a docs fix with a sign-off.** Work in a throwaway repository, not a real project. The first command deletes only `~/lab-notes/help/demo-repo`, and nothing else.

   ```bash
   rm -rf ~/lab-notes/help/demo-repo && mkdir -p ~/lab-notes/help/demo-repo && cd ~/lab-notes/help/demo-repo
   git init -q
   printf 'Run kubectl aply -f web.yaml to deploy.\n' > README.md
   git add README.md
   git -c user.name="Example Author" -c user.email="author@example.com" commit -q -m "docs: add deploy instruction"
   sed -i.bak 's/aply/apply/' README.md && rm README.md.bak
   git add README.md
   git -c user.name="Example Author" -c user.email="author@example.com" commit -q -s -m "docs: fix typo in apply command"
   git format-patch -1 --stdout | grep -n 'Signed-off-by'
   ```

   Expected: one line with a number in front, for example `6:Signed-off-by: Example Author <author@example.com>`. The line number can differ.
   If you see something else: no output means the commit was made without `-s`; run `git commit --amend -s --no-edit` in this throwaway repository and format the patch again. Use your own name and address in place of the example ones when you contribute for real, set once in your Git configuration. The `-i.bak` form works with both GNU and BSD `sed`.

   Clean up:

   ```bash
   rm -rf ~/lab-notes/help/demo-repo
   ```

   Expected: no output.
   If you see something else: `rm` reports a permission error only if you changed permissions; fix them with `chmod -R u+w` on that folder, then run it again.

6. **Write the final question and have it reviewed.** Copy the template to `~/lab-notes/help/question.md`, fill it in for a real problem you hit recently, and attach the contents of `versions.txt` (read it first and redact any API server address or hostname from connection errors) and the smallest reproduction. Ask a colleague to read only that file and tell you what they would need to ask next.

   ```bash
   cp ~/lab-notes/help/question-template.md ~/lab-notes/help/question.md
   grep -n 'Redaction check' ~/lab-notes/help/question.md
   ```

   Expected: one line with the `## Redaction check` heading and its line number.
   If you see something else: no output means the template was not copied; check that exercise 1 created it. Every question the colleague asks is a section you left out; add it and ask again before you post anywhere.

## Common mistakes

Asking before searching wastes other people's time, and the answer is often already in the documentation or the tracker. Search both for your version first, and say in the question what you found.

Writing "it does not work" gives nobody anything to act on: no error, no versions, no steps. Use the template from exercise 1.

Pasting a full log is how secrets, addresses and identifiers end up in public. Cut to the relevant lines and redact them, then read the result yourself.

Posting a real kubeconfig or token "to show the error" makes the credential public the moment you hit send. Never paste it; if you did, rotate it at once.

Opening an issue for a question uses the wrong channel, and the issue may simply be closed. Read `CONTRIBUTING` and use the channel the project names.

Assuming every project works the same bites when sign-off, CLA and branch rules differ and your first pull request bounces. Read each project's own documentation.

Contributing without checking your employer's policy can breach your contract, even when the work was done in your own time. Ask first.

## Check your understanding

1. What should you search before you ask, and in what order?
2. Name the parts of a good question.
3. Why is a minimal reproduction so useful?
4. What must never go into a public issue, and what do you do if it did?
5. What does `git commit -s` do, and why might a project require it?
6. What should you check before contributing to an open source project from work?

> [!question]- Answers
>
> 1. The documentation for the version you run, the exact error text, and the project's issue tracker (open and closed), guided by your troubleshooting method.
> 2. The goal, versions, what you ran, expected versus actual, a minimal reproduction, and what you already tried and read.
> 3. It lets someone else see the problem in minutes, and building it often shows you the answer.
> 4. Tokens, keys, passwords, kubeconfigs, internal hostnames, customer data and full unredacted logs. Treat it as leaked: rotate the credential, even if you deleted the post, and tell your security team.
> 5. It adds a `Signed-off-by` line with your name and address to the commit. Some projects use it to certify the Developer Certificate of Origin; others use a contributor licence agreement. Check each project's documentation.
> 6. Your employment contract and your employer's open source policy, and whether the contribution needs approval.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/giving-a-tech-talk-or-demo|Career 05: Giving a technical talk or an internal demo]]. Next optional lesson: [[learn/breaking-down-and-estimating-infrastructure-work|Career 07: Breaking down and estimating infrastructure work]].

Senior reading: [[management/inner-source-platform]] for contributing across teams inside a company, [[patterns/secret-scanning-pre-commit-and-ci]] for catching secrets before they leave your machine, and [[standards/data-classification-and-handling-standard]] for what may be shared and where. Back to [[learn/index|the learning path]].

## Sources

- Kubernetes contributor guide (https://www.kubernetes.dev/docs/guide/): how to start contributing to Kubernetes. Other projects have their own guides.
- GitHub Docs, "Contributing to a project" (https://docs.github.com/en/get-started/exploring-projects-on-github/contributing-to-a-project): forks, branches and pull requests.
- Developer Certificate of Origin (https://developercertificate.org/): the text a sign-off refers to in the projects that use it.
- Git documentation, `git commit` (https://git-scm.com/docs/git-commit) and `git format-patch` (https://git-scm.com/docs/git-format-patch): the `--signoff` option and patch output.
- Stack Overflow Help Center, "How to create a Minimal, Reproducible Example" (https://stackoverflow.com/help/minimal-reproducible-example): the idea of a minimal reproduction.

Not verified: the commands were not run for this page, the outputs are illustrative and the links were not re-checked on 2026-12-02.
