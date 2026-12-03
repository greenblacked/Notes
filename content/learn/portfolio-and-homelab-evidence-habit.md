---
title: "Career 12: Building a portfolio and a homelab evidence habit"
description: Keep a repository and README per homelab project, record outputs and decisions, redact secrets and private addresses, and walk a reviewer through it.
type: guide
tags:
  - learning
  - career
  - security
created: 2026-12-02
modified: 2026-12-03
draft: false
---

> [!info] Level: junior | Time: about 2.5 h, then a habit | You need: [[learn/lab-setup|Start 01: Set up your lab (and the homelab ladder)]] and at least one homelab project done; [[learn/security-basics-for-devops|Security 01: Security basics every DevOps engineer must know]] | Lab: Lab A (a Linux shell) and, for one exercise, Lab B (context `kind-lab`)

"I have run Kubernetes at home" is a claim. A repository with a README, the commands you ran, the output you got, the decisions you made and the thing that broke is evidence: a reviewer can read it, check it and ask you about it. This lesson shows how to turn the homelab projects P1 to P6 from the lab setup lesson into a small portfolio, without ever publishing a secret or a private address.

The habit matters more than the layout. Keeping notes while you work takes a few minutes a session. Reconstructing them months later, before an interview, takes days and is never accurate.

## What you will learn

- Why evidence beats claims, and what a reviewer can check.
- How to record as you go instead of after.
- A portfolio layout: one folder per homelab project and a top-level index.
- A per-project README template and a decision log entry format.
- What must never go public, and how to redact and check before the first push.
- How to walk someone through a project in five minutes.

## Why evidence beats claims

A line on a CV such as "experienced with Terraform" costs nothing to write and nothing to fake, so a careful reader discounts it. Evidence can be checked: a command, its output, a diagram and a note on why you chose one option over another. It also gives the interviewer something concrete to ask about, which is what the interview is for. See the Interviews section of [[learn/becoming-a-middle-devops-engineer#Interviews|Career 01: Interviews]] for what is scored.

Evidence does not need to be impressive. A small project explained honestly, failures included, reads better than a large one with no explanation.

## The habit: record as you go

Do not plan to write it up afterwards. Keep a notes file open while you work, and at the end of each session do three things. Paste the commands that mattered and the output that proved they worked. Write down any decision you made and the alternative you rejected. And write down anything that broke, what the symptom was and what fixed it.

Someone has an interview on Thursday and a homelab built over the spring (an invented example). The cluster works, but they cannot remember why the ingress is set up the way it is, or what the failing Pod was that week. They spend two evenings re-running things to rebuild a story that ten minutes after each session would have saved.

This is the same retrieval and practice habit as in [[learn/study-system-retrieval-and-deliberate-practice|Career 02: A study system]]: writing what you did from memory, soon after, is also how you remember it. A project you cannot explain a month later was not learned, only run.

## A portfolio layout

Use one folder per homelab project, named after the project, under one repository, with a top-level README that is an index. Separate repositories per project are also fine once a project is big enough; the layout inside stays the same.

```text
portfolio/
  README.md                 index: one line and one link per project
  .gitignore
  p1-vm-nginx/
    README.md
    evidence/
    decisions.md
  p2-compose-proxy/
  p3-cluster/
  p4-terraform-ci/
  p5-observability/
  p6-dr-drill/
```

The names follow the homelab ladder in [[learn/lab-setup|Start 01: Set up your lab (and the homelab ladder)]]: P1 a VM with nginx, P2 Compose and a reverse proxy, P3 a kind cluster, P4 Terraform and CI, P5 monitoring and an alert, P6 a disaster recovery drill. Only create a folder when you have done the project.

## A per-project README template

Every project README answers the same questions in the same order, so a reader learns the shape once. Copy this template and fill it in.

```markdown
# P3: A kind cluster with Helm, ingress and a rollback

## Problem

One or two sentences: what this is for and what "done" looks like.

## Design

A short description and a diagram (an image, or a text diagram in a code block).

## How to run

Exact commands, in order, from a clean machine. State the tool versions.

## Evidence

Commands you ran and the output they gave, with the date. Link the files in evidence/.

## Decisions and trade-offs

The choices you made and the alternatives. Link decisions.md.

## What broke and how I fixed it

Symptom, cause, fix, and how you checked the fix.

## What I would change

What you would do differently with more time or in production.

## Cleanup

Exact commands to remove everything the project created.
```

"What I would change" is the most useful section for a reviewer. It shows you know where the project falls short of production, which is more convincing than pretending it does not.

### A decision log entry

Keep decisions short and dated, in `decisions.md` in each project, newest first.

```text
## 2026-12-02: Use kind instead of k3s for the cluster

Context: one laptop, a need for a throw-away cluster that can be recreated in minutes.
Options: kind (nodes as containers), k3s (a small distribution on a VM).
Decision: kind, because recreating it is one command and it needs no VM.
Consequences: no real node failure to practise on; the load balancer needs extra setup.
How to reverse: delete the cluster and follow the k3s steps.
```

## What never goes public

A public repository is read by anyone, forever, including automated scanners that can find secrets within minutes of a push. Before anything is published, check it holds none of the following. Secrets come first: passwords, API keys, tokens, private keys and anything from a `.env` file. Next are kubeconfig files and their contents, such as the `client-key-data` field, which holds a private key, along with cloud credentials and Terraform state, which can contain secrets in plain text. Private IP addresses and hostnames, of your home network or anywhere else, map your network for an attacker. Employer data and customer names stay out entirely, even in a screenshot; if you are unsure, it stays out. See [[standards/data-classification-and-handling-standard|the data classification and handling standard]] for how data is graded.

If a real secret ever reaches a commit, deleting it in the next commit is not enough, because the history still has it. Treat it as leaked: revoke or rotate it first, then remove it from history. For secret scanning before commit and in CI, see [[patterns/secret-scanning-pre-commit-and-ci|Secret scanning in pre-commit and CI]], and for the basics see [[learn/security-basics-for-devops|Security 01]].

### Redaction

Redact in a copy, never in the original evidence, so you can still debug from the real output. Replace private addresses with a marker or with documentation addresses. Private IPv4 space is defined in RFC 1918: `10.0.0.0/8`, `172.16.0.0/12` (172.16.0.0 to 172.31.255.255) and `192.168.0.0/16`. The ranges reserved for examples are in RFC 5737: `192.0.2.0/24`, `198.51.100.0/24` and `203.0.113.0/24`. Use `example.com` for hostnames.

The `172.16.0.0/12` range is the one people get wrong: only the second number from 16 to 31 is private, so `172.15.x.x` and `172.32.x.x` are public and must not be matched.

## Showing it: a five-minute walkthrough

A hiring manager will not read every README, so prepare to walk them through one project in five minutes and practise it out loud. Spend the first minute on the problem and why you chose it, and the second on the design, with the diagram. In the third, show a live or recorded run of the evidence, not a slide. Use the fourth for one thing that broke and how you found the cause, and the fifth for what you would change for production.

Stop at five minutes and invite questions; the questions are the interview. For structure and delivery, see [[learn/giving-a-tech-talk-or-demo|Career 05: Giving a tech talk or demo]].

## Hands-on exercises

Run these in Lab A, except exercise 2, which reads the cluster in Lab B. Everything stays on your machine. You will not add a remote or push anything in this lesson: the repository stays local until you have reviewed it. Exercises 3 and 4 were checked on the sample text below; outputs elsewhere are illustrative.

1. **Create the local repository and the layout.**

   ```bash
   mkdir -p ~/portfolio && cd ~/portfolio
   git init
   mkdir -p p1-vm-nginx p3-cluster/evidence p4-terraform-ci
   cat > README.md <<'EOF'
   # Homelab portfolio

   Small projects from my homelab. Each folder has a README with the problem, how to run it, the evidence, the decisions and what I would change.

   | Project | What it shows |
   | ------- | ------------- |
   | [p1-vm-nginx](p1-vm-nginx/) | A VM with nginx, a systemd unit and a tested backup |
   | [p3-cluster](p3-cluster/) | A kind cluster, Helm, ingress and a rollback |
   | [p4-terraform-ci](p4-terraform-ci/) | Terraform and CI on one repository |
   EOF
   find . -path ./.git -prune -o -print | sort
   ```

   Expected:

   ```text
   .
   ./README.md
   ./p1-vm-nginx
   ./p3-cluster
   ./p3-cluster/evidence
   ./p4-terraform-ci
   ```

   If you see something else: `git init` printing a hint about the default branch name is normal. If a folder is missing, run the `mkdir` line again. Do not run `git remote add`; there is no remote yet.

2. **Capture evidence from the cluster.** This is read-only: it runs the guard first, then only `get`. Skip it if you have no cluster yet and use any command output from another project instead.

   ```bash
   mkdir -p ~/portfolio-scratch
   cd ~/portfolio || echo "missing ~/portfolio" >&2
   [ "$(kubectl config current-context)" = kind-lab ] || echo "WARNING: current context is not kind-lab; every command below still pins --context kind-lab" >&2
   kubectl --context kind-lab get nodes -o wide > ~/portfolio-scratch/nodes.txt
   { date -u +%Y-%m-%d; kubectl version --client; } > p3-cluster/evidence/context.txt
   cat ~/portfolio-scratch/nodes.txt
   ```

   Expected (illustrative; names, versions and addresses depend on your cluster):

   ```text
   NAME                    STATUS   ROLES           AGE   VERSION   INTERNAL-IP   EXTERNAL-IP   OS-IMAGE
   lab-control-plane       Ready    control-plane   2d    v1.xx.x   172.18.0.2    <none>        Debian GNU/Linux
   ```

   `context.txt` holds the date and the client version of `kubectl`, so a reader knows what produced the output. `kubectl version --client` does not contact the cluster.
   The raw `nodes.txt` is written outside the repository, in `~/portfolio-scratch`, so it cannot be committed by accident; only the redacted copy goes into the repository in the next exercise.
   If you see something else: if the guard prints a `WARNING`, the commands still pin `--context kind-lab`, but check `kubectl config get-contexts` shows `kind-lab`. If `nodes.txt` is empty or shows a connection error, the cluster is not running; start it, and do not paste an error into your evidence. Note that the INTERNAL-IP column is a private address: it is redacted in the next exercise.

3. **Redact private addresses in a copy.** Make a sample file outside the repository, with one address in each range and some that must not match.

   ```bash
   mkdir -p ~/portfolio-scratch
   cat > ~/portfolio-scratch/sample.txt <<'EOF'
   control  10.1.2.3
   worker1  172.16.0.5
   worker2  172.31.255.9
   outside  172.32.0.1
   also out 172.15.4.4
   home     192.168.1.20
   example  203.0.113.7
   version  110.1.2.3
   EOF
   perl -pe 's/\b(10(\.\d{1,3}){3}|172\.(1[6-9]|2[0-9]|3[01])(\.\d{1,3}){2}|192\.168(\.\d{1,3}){2})\b/REDACTED-IP/g' ~/portfolio-scratch/sample.txt > ~/portfolio-scratch/sample.redacted.txt
   cat ~/portfolio-scratch/sample.redacted.txt
   ```

   Expected (`perl` is used because `\b` is not portable in `sed`: BSD `sed` on macOS ignores it and nothing is replaced):

   ```text
   control  REDACTED-IP
   worker1  REDACTED-IP
   worker2  REDACTED-IP
   outside  172.32.0.1
   also out 172.15.4.4
   home     REDACTED-IP
   example  203.0.113.7
   version  110.1.2.3
   ```

   The three alternatives match `10.x.x.x`, `172.16` to `172.31` and `192.168.x.x`; `\b` stops it matching inside a longer number such as `110.1.2.3`. This pattern covers private IPv4 ranges only: it does not redact hostnames, IPv6 unique local addresses (`fd00::/8`) or the shared range `100.64.0.0/10`, so read the output yourself. Now apply the same command to your real evidence, writing the redacted copy into the repository and leaving the raw file outside it, then check the copy:

   ```bash
   cd ~/portfolio || echo "missing ~/portfolio" >&2
   perl -pe 's/\b(10(\.\d{1,3}){3}|172\.(1[6-9]|2[0-9]|3[01])(\.\d{1,3}){2}|192\.168(\.\d{1,3}){2})\b/REDACTED-IP/g' ~/portfolio-scratch/nodes.txt > p3-cluster/evidence/nodes.redacted.txt
   grep -nE '\b(10(\.[0-9]{1,3}){3}|172\.(1[6-9]|2[0-9]|3[01])(\.[0-9]{1,3}){2}|192\.168(\.[0-9]{1,3}){2})\b' p3-cluster/evidence/nodes.redacted.txt; echo "grep exit: $?"
   ```

   Expected: no matching lines and `grep exit: 1`. Run the same `grep` again before every commit.
   If you see something else: if nothing is replaced, check that you used the exact pattern and did not drop a backslash; on a hit, redact that line by hand. The IP ranges are in Sources.

4. **Run a pre-publish check and add a `.gitignore`.** The patterns build the private-key header at run time, so this page contains no secret-looking text. The last pattern, `$ip`, looks for private IPv4 addresses (IPv4 only, as in exercise 3).

   ```bash
   cd ~/portfolio || echo "missing ~/portfolio" >&2
   cat > .gitignore <<'EOF'
   kubeconfig
   *.kubeconfig
   .kube/
   .env
   .env.*
   *.pem
   *.key
   *.tfstate
   *.tfstate.*
   .terraform/
   EOF
   hdr="-----BEGIN [A-Z ]*""PRIVATE KEY"
   ip='\b(10(\.[0-9]{1,3}){3}|172\.(1[6-9]|2[0-9]|3[01])(\.[0-9]{1,3}){2}|192\.168(\.[0-9]{1,3}){2})\b'
   grep -rnIiE --exclude-dir=.git -e "$hdr" -e 'client-key-data' -e '(token|password)[[:space:]]*[:=]' -e "$ip" . ; echo "grep exit: $?"

   ```

Expected: no matching lines, then `grep exit: 1` (exit 1 means no matches).
Prove the check works on a throw-away file outside the repository:

```bash
printf '%s\n' "-----BEGIN ""PRIVATE KEY" "-----BEGIN ""OPENSSH PRIVATE KEY" > ~/portfolio-scratch/fake.txt
printf 'password: not-a-real-value\n' >> ~/portfolio-scratch/fake.txt
grep -rnIiE -e "$hdr" -e '(token|password)[[:space:]]*[:=]' ~/portfolio-scratch/fake.txt; echo "grep exit: $?"
rm ~/portfolio-scratch/fake.txt
```

Expected: three matching lines (a PKCS#8 header, an OpenSSH header and the password line) and `grep exit: 0`. The `[A-Z ]*` in the header pattern also catches `RSA`, `EC` and `ENCRYPTED` private keys.
If you see something else, on a hit in the repository: look at the line. If it is a real secret, remove it, rotate or revoke it (assume it is exposed), and do this before the first push, rewriting the local history if it was committed (see GitHub's guide in Sources; nothing is pushed yet, so a local rewrite is safe, but ask a colleague first if you are unsure). If it is only an example, rewrite it so it is obviously fake. A grep is a safety net, not proof: also read every file. See [[learn/security-basics-for-devops|Security 01]] for handling a leaked secret, and use a scanner as in [[patterns/secret-scanning-pre-commit-and-ci|Secret scanning in pre-commit and CI]].

5. **Write one project README and one decision entry.** Use the template and your own project; this example is for P3.

   ```bash
   cd ~/portfolio || echo "missing ~/portfolio" >&2
   cat > p3-cluster/README.md <<'EOF'
   # P3: A kind cluster with Helm, ingress and a rollback

   ## Problem

   A throw-away Kubernetes cluster on one laptop where I can deploy a chart, expose it and roll it back.

   ## Design

   A single-node kind cluster named lab, an ingress controller and one chart.

   ## How to run

   Create the cluster, install the chart, check the Pods. Tool versions are in evidence/context.txt.

   ## Evidence

   - evidence/nodes.redacted.txt: the nodes, with private addresses redacted.

   ## Decisions and trade-offs

   See decisions.md.

   ## What broke and how I fixed it

   The first Pod stayed in ImagePullBackOff because the image tag did not exist. I listed the tags and chose one that does.

   ## What I would change

   Add a network policy and resource limits, and run the checks in CI.

   ## Cleanup

   Delete the kind cluster named lab.
   EOF
   cat > p3-cluster/decisions.md <<'EOF'
   ## 2026-12-02: Use kind instead of k3s

   Context: one laptop and a need to recreate the cluster in minutes.
   Decision: kind, because recreating it is one command and it needs no VM.
   Consequences: no real node failure to practise on.
   How to reverse: delete the cluster and follow the k3s steps.
   EOF
   wc -l p3-cluster/README.md p3-cluster/decisions.md
   ```

   Expected: `33 p3-cluster/README.md`, `6 p3-cluster/decisions.md` and `39 total`.
   If you see something else: a count of 0 means the heredoc did not run; check the closing `EOF` is on a line of its own with no spaces before it. Replace the example text with your own facts: a README that says what you did not do is more credible than one that says everything worked.

6. **Rehearse the five-minute walkthrough and time it.** Say it aloud for one project, with a timer and your README open.

   ```bash
   cd ~/portfolio || echo "missing ~/portfolio" >&2
   start=$(date +%s)
   printf 'Press Enter when you have finished the walkthrough: '
   read -r _
   echo "elapsed: $(( $(date +%s) - start )) seconds"
   ```

   Expected: `elapsed:` followed by a number. Aim for 240 to 300 seconds.
   If you see something else: far under four minutes usually means you skipped the part that broke or the "what I would change" part; far over five means the design section is too long, so cut it. Do it again, and then once for a friend. Before you commit, run the check from exercise 4 again and confirm it prints no match. Commit locally if you are happy (`git add -A && git commit`), with the author details you normally use, and do not push.

## Common mistakes

Writing it up afterwards is the usual one: the output and the reasons are forgotten and the README comes out vague. Record commands, output and decisions in each session. Showing only the happy path has a similar cost, because it reads as copied from a tutorial. Always fill in what broke and how you fixed it.

Publishing a kubeconfig, a `.env` file or Terraform state bites hardest, because they contain credentials and scanners can find them within minutes; add a `.gitignore` from the first commit and check before every push. Leaving private addresses and hostnames in output maps your network, so redact in a copy and use documentation addresses and `example.com`. Deleting a leaked secret in a later commit leaves it in the history. Rotate it first, then remove it from the history.

A regex that matches too much or too little either breaks real public addresses or leaves private ones behind, so test it on a sample with addresses just inside and just outside each range. Including employer or customer material can breach your contract or confidentiality duties and breaks their trust; leave it out entirely. Finally, a project with no cleanup section leaves readers who run it with resources still running, and it suggests you do not think about cost, so always give the exact cleanup commands.

## Check your understanding

1. Why is evidence stronger than a claim on a CV?
2. What three things do you record after each working session?
3. Which sections does a project README need, in order?
4. Name four kinds of content that must never be published.
5. Which second octets of `172.x.x.x` are private?
6. A real token was committed locally and has not been pushed. What do you do?
7. What are the five parts of the walkthrough?

> [!question]- Answers
>
> 1. A reviewer can check it, and it gives the interviewer concrete things to ask about.
> 2. The commands and output that mattered, the decisions with the rejected alternatives, and anything that broke with its cause and fix.
> 3. Problem, design, how to run, evidence, decisions and trade-offs, what broke and how I fixed it, what I would change, cleanup.
> 4. Any of: secrets and tokens, kubeconfigs and private keys, Terraform state, private IP addresses and hostnames, employer data, customer names.
> 5. 16 to 31 (`172.16.0.0/12`); `172.15.x.x` and `172.32.x.x` are public.
> 6. Treat it as exposed: revoke or rotate it, then remove it from the history before the first push, and add a check so it does not happen again.
> 7. The problem, the design, a run of the evidence, one thing that broke, and what you would change for production.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/learning-from-public-incident-reports|Career 11: Learning from public incident reports]]. Next optional lesson: [[learn/certification-study-plans-with-lab-drills|Career 13: Certification study plans with lab drills]].

Senior reading: [[management/hiring-devops-engineers]] for what interviewers look for, [[management/career-ladder-devops]] for how the expectations grow, and [[standards/data-classification-and-handling-standard]] for how data is graded. Back to [[learn/index|the learning path]].

## Sources

- Git documentation, `git init` (https://git-scm.com/docs/git-init) and gitignore (https://git-scm.com/docs/gitignore): creating a repository and the ignore-file pattern format.
- GNU sed manual (https://www.gnu.org/software/sed/manual/sed.html): the `s` command and extended regular expressions with `-E`.
- GitHub docs, Removing sensitive data from a repository (https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository): rotating a leaked secret and removing it from history.
- RFC 1918 (https://www.rfc-editor.org/rfc/rfc1918): the private IPv4 ranges. RFC 5737 (https://www.rfc-editor.org/rfc/rfc5737): the IPv4 documentation ranges.

Not verified: the `sed` command in exercise 3 was run on the sample text with GNU sed; the other commands and outputs were not run for this page and are illustrative, and the links were not re-checked on 2026-12-02.
