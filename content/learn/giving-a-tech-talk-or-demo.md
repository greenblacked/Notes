---
title: "Career 05: Giving a technical talk or an internal demo"
description: Plan one idea, script and rehearse a lab demo with a fallback transcript, redact before sharing and ask for feedback that tells you what to change.
type: guide
tags:
  - learning
  - career
  - team-process
created: 2026-12-02
modified: 2026-12-03
draft: false
---

> [!info] Level: junior-middle | Time: about 3 h | You need: [[learn/writing-runbooks-and-technical-docs|Career 04: Writing runbooks and technical docs a stranger can follow]] and [[learn/pull-requests-and-code-review|Git 03: Pull requests and code review]] | Lab: Lab A (a Linux shell) and Lab B (the kind cluster `lab`) from [[learn/lab-setup|Start 01: Set up your lab]]

Sooner or later someone asks you to show the team what you built: a ten-minute demo at the end of a sprint, a lightning talk, a readout after an incident. Engineers often dread it, and the usual failures are the same ones every time: too many ideas, a live demo that breaks, a talk that runs over and slides that show a secret on the projector.

This lesson treats a talk as engineering work. You choose one idea, script the demo like a runbook, rehearse it with a clock, keep a transcript in case the live run fails, redact what must not be shared, and ask for feedback you can act on. The lab is small on purpose: a Deployment on the kind cluster.

> [!note] About the image used here
> The exercises reuse the image `nginxinc/nginx-unprivileged:1.27-alpine` that Kubernetes 02 uses. The tag, its port and its existence were not checked on the day of writing. Read the image's page on Docker Hub, and if the tag is gone, pick another existing tag of the same image.

## What you will learn

- How to choose one idea and the single sentence you want the audience to repeat.
- Three common shapes: a team demo, a lightning talk and a post-incident readout.
- How to script a demo with prechecks and a fallback transcript.
- How to time a talk by rehearsing, not by guessing.
- How to redact before you share slides, recordings and logs.
- How to ask for specific feedback and record it.

## One idea, one sentence

A talk with five ideas leaves the audience with none. Pick one idea and write the sentence you would like someone to repeat in the corridor afterwards. "A failed rollout can be undone in one command, and we now know which one" is one. So is "Our alerts now link to a runbook, so the on-call engineer does not have to search", and so is "We can recreate the test environment in ten minutes from the repository".

Everything in the talk either supports that sentence or gets cut. If you cannot write the sentence, you are not ready to write slides. Then think about the audience: what they already know, what they need to decide or do, and what you want from them at the end. Finish with a clear ask, even a small one ("try the script on your branch this week").

## Three shapes

| Shape                 | Length              | Goal                                   | Skeleton                                                                   |
| --------------------- | ------------------- | -------------------------------------- | -------------------------------------------------------------------------- |
| Team demo             | about 10 minutes    | show a change working                  | the problem, the demo, what changes for the team, the ask                  |
| Lightning talk        | a few minutes       | plant one idea                         | one story or example, the takeaway sentence, where to learn more           |
| Post-incident readout | as the format needs | share what happened and what we change | timeline, contributing factors, what worked, actions, in a blameless style |

Times here are examples. Agree the real slot with whoever runs the meeting, and rehearse to that slot.

A post-incident readout follows [[standards/blameless-postmortems]]: it describes systems, decisions and conditions, not people at fault. The audience should leave knowing what is changing and who owns each action, not who to blame. The Google SRE book's chapter on postmortem culture (see Sources) explains the thinking.

## A demo is a script, not an improvisation

The night before a demo, he opens a terminal for one last run-through and the prompt says production (an invented scene). The commands he had in his shell history would have worked there too. Nobody sets out to demo against the wrong cluster, but a live demo has more ways to fail than any slide, and that one is the worst.

So treat the demo like a runbook, as in [[learn/writing-runbooks-and-technical-docs|Career 04]]. Script every step, with a line you will say and a command you will run. Precheck before you start: confirm you are on the right cluster and that the tools respond, so you fail in private rather than on stage. Put a `read -r` between steps, so you can talk while the output is on screen instead of the script racing ahead. Make the demo end by deleting what it created, so the second rehearsal starts from the same state. And record one good run to a file as a fallback transcript, because if the network, the cluster or the projector fails you would rather read it out than apologise.

Do not demo in a production environment. Use the lab, or a throwaway environment that exists for it.

## Timing comes from rehearsing

You cannot know how long a talk takes by looking at the slides. Say it out loud, with the demo, against a clock. A first rehearsal usually runs longer than you expect, because you pause, repeat and explain. When it is too long, cut content rather than speaking faster. Rehearse at least twice, once alone and once for a colleague, and plan a little slack, since demos run long. This lesson gives no speaking rates, because they vary between people; measure yours.

## Redact before you share

Slides, recordings and transcripts are shared more widely than the meeting they came from, so check them before they leave your laptop. Remove secrets, tokens, keys and kubeconfig contents: terminals scroll, and one `env` or `kubectl config view` on a recording is enough to leak one. Remove customer data and anything personal. Replace internal hostnames and real addresses with example domains and the documentation ranges 192.0.2.0/24, 198.51.100.0/24 and 203.0.113.0/24. And look at the browser tabs, the terminal prompt and the notification area before you share your screen.

Exercise 5 gives you a quick check for the files.

## Ask for feedback you can use

"Any questions?" gets silence, and "How was it?" gets "good". Ask three specific questions instead, and send them to two people who were in the room:

1. What was the one idea you took away?
2. Where did you lose the thread, or want more detail?
3. What would you cut, or what should I do differently next time?

If the first answer does not match your sentence, that is the most useful result you can get: the talk did not carry the idea.

## Hands-on exercises

Run these in Lab A, with Lab B (the kind cluster `lab`) for the demo script. All shown output is illustrative.

1. **Write the outline and count the words.**

   ```bash
   mkdir -p ~/lab-notes/talk
   cat > ~/lab-notes/talk/outline.md <<'EOF'
   # Talk outline

   Title: Undoing a stuck rollout in one command
   Takeaway (one sentence): A failed rollout can be undone with kubectl rollout undo, and we have a runbook for it.
   Point 1: How a rolling update keeps old Pods serving while a new one fails.
   Point 2: How to see the failure with kubectl get pods.
   Point 3: How to undo it and prove it worked.
   Demo: create web, break the image, undo.
   Ask: read the runbook and try it once this week.
   EOF
   wc -w ~/lab-notes/talk/outline.md
   ```

   Expected: a count and the path, for example `78 /home/<you>/lab-notes/talk/outline.md`. The count depends on your wording; a short outline is fine.
   If you see something else: if `wc` reports a very small number, the heredoc did not run; check that the closing `EOF` starts at the beginning of a line. On macOS, `wc -w` prints the count with leading spaces; that is normal. On Windows, use Git Bash or WSL.

2. **Write the demo script.**

   ```bash
   cat > ~/lab-notes/talk/demo.sh <<'EOF'
   #!/usr/bin/env bash
   set -Eeuo pipefail

   expected_context="kind-lab"
   if [ "$(kubectl config current-context)" != "$expected_context" ]; then
     echo "Wrong context: expected $expected_context" >&2
     exit 1
   fi

   step() {
     echo
     echo "== $1"
     read -r -p "Press Enter to run: " _
   }

   step "Show the cluster"
   kubectl get nodes

   step "Create the web Deployment with the pinned image"
   kubectl create deployment web --image=nginxinc/nginx-unprivileged:1.27-alpine --port=8080
   kubectl rollout status deployment/web --timeout=60s

   step "Scale it to 3"
   kubectl scale deployment/web --replicas=3
   kubectl rollout status deployment/web --timeout=60s

   step "Show the Pods"
   kubectl get pods -l app=web

   echo
   echo "Demo finished. Clean up with: kubectl --context kind-lab delete deployment web"
   EOF
   bash -n ~/lab-notes/talk/demo.sh && echo syntax ok
   ```

   Expected: `syntax ok`. `bash -n` only checks syntax; it runs nothing.
   If you see something else: an error such as `syntax error near unexpected token` names a line; look for a missing `fi` or `}`. If the script is later run through `sh` instead of `bash`, `read -p` may not work; always start it with `bash`.

   Now run it, pressing Enter at each step:

   ```bash
   bash ~/lab-notes/talk/demo.sh
   ```

   Expected (illustrative): the node list, `deployment.apps/web created`, `successfully rolled out` twice, then three Pods named `web-<hash>-<suffix>` in `Running`.
   If you see something else: `Wrong context` means `kubectl` points elsewhere; check `kubectl config get-contexts` for `kind-lab`, since the commands pin it and you do not need to switch. `AlreadyExists` means a Deployment named `web` is left over; run the cleanup below and start again. `ImagePullBackOff` means the tag was not found or cannot be pulled; pick another existing tag.

   Clean up:

   ```bash
   kubectl --context kind-lab delete deployment web
   ```

   Expected: `deployment.apps "web" deleted`.
   If you see something else: `NotFound` means it is already gone, which is fine.

3. **Record a fallback transcript.** Run the demo again, this time through `tee`, pressing Enter at each step.

   ```bash
   cd ~/lab-notes/talk
   bash demo.sh 2>&1 | tee demo-transcript.txt
   test -s demo-transcript.txt && echo "transcript not empty"
   kubectl --context kind-lab delete deployment web
   ```

   Expected: the same output as before, then `transcript not empty`, then `deployment.apps "web" deleted`.
   If you see something else: if `test -s` prints nothing, the file is empty or missing; check that you were in `~/lab-notes/talk`. If the prompt text does not appear while piped, that is normal: some shells do not echo the `read -p` prompt when the output is not a terminal, and your keypress still works.

4. **A timed rehearsal.**

   ```bash
   start=$(date +%s)
   bash ~/lab-notes/talk/demo.sh
   end=$(date +%s)
   echo "elapsed: $((end - start)) seconds"
   kubectl --context kind-lab delete deployment web
   ```

   Expected: your demo output, then a line such as `elapsed: 95 seconds`. The number depends on how fast you press Enter and how fast the cluster pulls the image.
   If you see something else: if the elapsed time is near zero, the script exited early, most likely on the context check. Rehearse again, this time saying the lines aloud, and note the total in your outline.

5. **Redaction check.** Look for secret-like words and for IPv4 addresses outside the documentation ranges.

   ```bash
   cd ~/lab-notes/talk
   grep -nEi 'password|passwd|secret|token|api[_-]?key|BEGIN [A-Z ]*PRIVATE KEY' outline.md demo-transcript.txt
   grep -nE '[0-9]{1,3}(\.[0-9]{1,3}){3}' outline.md demo-transcript.txt | grep -vE '192\.0\.2\.|198\.51\.100\.|203\.0\.113\.'
   ```

   Expected: no output from either command.
   If you see something else: a match in the first command is a word that looks like a secret; check whether it is a real value and remove it. A match in the second is an address outside the documentation ranges, often a Pod or node address printed by `kubectl`; replace it with a documentation address in the copy you share, or crop it from the slide. `grep` exits with status 1 when nothing matches, which is the good result. This is a first pass, not a scanner; look at the recording yourself as well.

6. **Ask for feedback.** Write the three questions to a file, then send them to two colleagues after your talk or rehearsal, and log the answers in a second file.

   ```bash
   cat > ~/lab-notes/talk/feedback-questions.md <<'EOF'
   1. What was the one idea you took away?
   2. Where did you lose the thread, or want more detail?
   3. What would you cut, or what should I do differently next time?
   EOF
   printf 'who\tq1 idea they took away\tq2 lost the thread\tq3 cut or change\n' > ~/lab-notes/talk/feedback-log.tsv
   cat ~/lab-notes/talk/feedback-log.tsv
   ```

   Expected: the header line of the log. Add one row per colleague, using tabs between columns.
   If you see something else: if the columns run together in your editor, you typed spaces instead of tabs; the header line from `printf` has real tabs. Compare each answer to your takeaway sentence; if two people took away something else, change the talk, not the people.

## Common mistakes

- Too many ideas. The audience remembers nothing, so keep one takeaway sentence and cut what does not support it.
- A live demo with no precheck. The failure happens in front of the audience. Check the context and the tools at the start of the script.
- No fallback. One network problem ends the talk, so keep a transcript or recording of a good run.
- Timing by guess. You run over and lose the ask. Rehearse with a clock, and cut content.
- Secrets on the screen. Recordings and slides travel, so redact, and check the terminal, tabs and notifications before sharing.
- Asking "any questions?". It teaches you nothing. Ask three specific questions and compare the answers to your takeaway.
- Blame in a readout. People stop reporting problems, so follow [[standards/blameless-postmortems]].

## Check your understanding

1. What is the takeaway sentence for, and when do you write it?
2. How does a post-incident readout differ from a team demo?
3. Why does the demo script check the cluster context first?
4. Why keep a fallback transcript?
5. Why time a talk by rehearsing rather than by counting slides?
6. Which three questions would you ask for feedback, and what does a mismatch with your takeaway tell you?

> [!question]- Answers
>
> 1. It names the one idea the audience should repeat, so you can cut everything else. Write it before the slides.
> 2. A readout reports what happened and what changes, in a blameless way, with owned actions; a demo shows a change working and asks for something.
> 3. A wrong context means the commands run against another cluster. Checking first makes it fail in private, before anything is changed.
> 4. If the live run fails, you can show or read a real earlier run instead.
> 5. Only speaking it aloud with the demo shows how long it takes. Slides do not show pauses, repeats or output waiting.
> 6. For example: what idea did you take away, where did you lose the thread, what would you cut. A mismatch means the talk did not carry the idea, so change the talk.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/writing-runbooks-and-technical-docs|Career 04: Writing runbooks and technical docs a stranger can follow]]. Next optional lesson: [[learn/asking-for-help-and-contributing-to-communities|Career 06: Asking for help and contributing to open source]].

Senior reading: [[management/team-rituals-and-meeting-cadence]] for the demo as a team ritual, [[management/stakeholder-communication]] for talking to people who decide, and [[management/incident-review-programme]] for how readouts fit into a review programme. Back to [[learn/index|the learning path]].

## Sources

- Kubernetes documentation, `kubectl` reference (https://kubernetes.io/docs/reference/kubectl/): `get`, `create deployment`, `scale`, `rollout status` and `delete`. Not checked against a specific version.
- GNU Bash reference manual (https://www.gnu.org/software/bash/manual/bash.html): `set -Eeuo pipefail` and the `read` builtin.
- Google, _Site Reliability Engineering_ (O'Reilly, 2016), the chapter on postmortem culture (https://sre.google/sre-book/postmortem-culture/): learning from failure without blame.

Not verified: the commands were not run for this page, the outputs are illustrative and the links were not re-checked on 2026-12-02.
