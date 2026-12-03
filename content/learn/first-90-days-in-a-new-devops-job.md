---
title: "Career 15: Your first 90 days in a new DevOps job"
description: Plan your own start in a new DevOps job - access, a system map, a first small change, on-call shadowing, one owned thing and a 90-day check-in.
type: guide
tags:
  - learning
  - career
  - on-call
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: junior | Time: about 2.5 h, then the first three months | You need: [[learn/becoming-a-middle-devops-engineer|Career 01: Becoming a middle DevOps engineer]] | Lab: Lab A (a Linux shell) and Lab B (context kind-lab) for one exercise

In your second week you have read access to three clusters, a wiki that disagrees with itself, a laptop that still does not have the right VPN profile and a buddy who is on call and answers in short bursts. Nobody is unkind. Everybody is busy. The temptation is to fix something, anything, to prove you were worth hiring. That instinct is the most expensive one you have in the first month, and this lesson is mostly about spending it better.

The scenes here are a composite, not a real team. Real jobs differ in tooling and in how much help you get, so treat the shape as a guide and the dates as yours to move. This lesson is about your side of the start. If you manage people, the other half is in [[management/onboarding-engineers]] and [[management/first-90-days-as-em]], and this page does not repeat them.

## What you will learn

- What to do in weeks 1 and 2: get access, use your buddy well and read before you change anything.
- How to build a personal system map and glossary while the facts are fresh.
- How to ship a first small change through the real pipeline, and why the size matters less than the route.
- How to shadow on-call before you join the rota, and what to write down while you do.
- What days 30 to 60 and 60 to 90 usually look like, including agreeing expectations at a check-in.
- Which early habits cost you trust, and the safety habit that protects you on an estate you do not know yet.

## Weeks 1 and 2: access, a buddy, and reading first

Start with access, because it is slow and it is the thing that blocks everything else. Make a short list on day one of what you need: source control, the CI system, the chat and ticketing tools, the cloud console, read-only cluster access, the on-call tool and the secrets store. Ask for them in one message to your manager or buddy rather than one at a time as you trip over them. Ask for read access first. Write access to production is normally granted in steps, and a sensible team will not hand it over on day one. If it does, say so quietly and use it as little as you can.

Your buddy is the person who makes the unwritten parts of the job readable. A good buddy is not your manager and has been around long enough to know why things are the way they are; the manager's view of the role is in [[onboarding-engineers#Buddy]]. Your job is to make the buddy's time cheap. Batch your questions, try for ten minutes before you ask, and say what you already tried: "the deploy job fails at the lint step with this message, and I have checked the config in the repo" gets a better answer than "the deploy is broken". Ask the questions that feel silly early, because after a month they feel sillier and you will stop asking them.

Then read. Read the architecture diagram if there is one, the last few post-incident reviews, the runbooks index, the README of the main infrastructure repository and the pipeline definitions. Read merged changes from the last month; they show you how the team actually works, which is often different from the wiki. Expect contradictions. When two documents disagree, do not decide which one is right in your head. Note it, ask once, and when you get the answer, fix the document if you can. That small habit builds more goodwill than any clever refactor.

### Map the systems

While you read, answer three questions for every system you meet: what runs where, who owns it, and how does a change reach production. The third one is the one people skip. Knowing that a service runs on a cluster is easy. Knowing that a merge to the main branch triggers a pipeline, that the pipeline builds an image, that a second repository holds the Helm values, that someone approves the promotion and that the rollout happens at a set time is the knowledge that makes you useful in an incident.

Keep this in a plain file you own, not in your head and not scattered across chat. Here is the shape I would use, and the exercises below create it.

| Question                        | Where you write the answer                       |
| ------------------------------- | ------------------------------------------------ |
| What runs where                 | One line per system: name, environment, platform |
| Who owns it                     | A team or a person, and how to reach them        |
| How a change gets to production | The route from merge to running, in order        |

Keep a glossary next to it. Every team has its own words: a nickname for a cluster, an acronym for an internal tool, a word that means something slightly different from what it means elsewhere. The first fortnight is the only time you will notice these, because afterwards they stop sounding strange. Write each one down with the date and who explained it. Later you can turn the glossary into a proper page for the next person who joins, which is a gift and a good first documentation fix.

### Your first small change

Make a first change within the first week or two, and make it small: a typo in a runbook, a stale link, a missing label in a template, a comment that was wrong. The content hardly matters. What you are learning is the route: how to branch, how review works here, what CI checks, who approves, how it deploys and how you confirm it landed. Do it through the real pipeline, not around it, and do not ask for an exception to speed it up. If the route is painful, you now know something true about the team's daily life, and you can say so kindly after you have used it a few times.

A small change that goes wrong teaches you more than a large one that goes right, as long as you tell people. If CI fails for a reason you did not expect, say what you found and what you changed. That is how trust is built in the first month. Nobody expects you to be flawless; they want to see that you notice, say so early and fix it without drama.

## Shadowing on-call before you join the rota

Most teams will let you watch before you carry the pager, and if yours has not offered, ask. Shadowing means you are on the rota as an observer: you see the alerts that fire, you join the handovers, you read the incident channel as it happens and you do not act on production unless someone asks you to. The full lesson on what to do when a page lands is [[learn/on-call-incidents-and-postmortems]]; here the point is what you gain from simply being there.

Keep a log during the week. For each alert, write when it fired, what the primary did first, which runbook or dashboard they opened and whether it was the right one. Most of the value is in the gaps: the alert that nobody understood, the runbook that was out of date, the step the primary knew by heart and that is written down nowhere. By the end of the week you will have a short, honest list of what the on-call experience is actually like, and some of the entries are fixes you can make. You will also know which alerts are noise before you are the one woken by them.

## Days 30 to 60: own one small thing

By now you know where things are and who to ask. The next step is to own one small thing end to end: a pipeline template, a single alert, a Helm chart upgrade, a cleanup of old resources. End to end means you plan it, make the change, roll it out, check that it worked and write down what you did. It should be small enough that you can finish it in a few weeks, and real enough that somebody would notice if it were done badly. Ask your manager to confirm the choice. If the team picks it for you, so much the better; if not, propose it with a sentence on why it matters.

Pair this with fixing one document you actually used. You will have a fresh view of which pages mislead a newcomer, and that view fades quickly. Fix the page, run the commands yourself first, and say when you have not been able to test something. The habits for doing this well are in [[learn/writing-runbooks-and-technical-docs]]. A short, accurate correction from a new joiner is usually welcomed far more than a rewrite.

Somewhere in this period you will probably move from shadowing to a first supervised on-call shift, with someone senior as a backup. If you feel unready, say so. A team that sets you up with a safety net would rather hear it now than find out during an incident.

## Days 60 to 90: agree expectations

In the last month, the work changes shape. You take more of the owned area, you start to carry on-call with the safety net still in place, and you begin to have opinions that are backed by what you have seen. This is the moment to ask for a check-in with your manager at about the 90-day mark and to arrive with something written.

Bring the plan you made at the start, with what you did against each line, what slipped and why, and what you would like next. Ask three plain questions: what is going well, what should I do differently, and what would you like me to own by day 180? Agree the answer in writing, so that both of you leave with the same understanding. If you do not know how to use one-to-one time well, the sibling lesson [[learn/feedback-one-on-ones-and-owning-your-growth]] goes deeper. The point is that you decide what "doing well" means together, rather than guessing from silence.

## What not to do early

The three mistakes I see most often are variations on one idea: acting as if you understand more than you do.

The first is rewriting things you do not yet understand. A pipeline that looks tangled might be tangled because of a constraint you have not met yet: an audit rule, a legacy system, an outage three years ago. Write down what looks wrong, keep it for a few months, and then ask. Some of it will turn out to be sensible; the rest will be a strong, evidence-backed proposal.

The second is running commands in production because someone pasted them into chat. A command from a colleague, even a trusted one, was written for their context, their environment and their idea of what the system looks like at that moment. Read it, understand every flag, and check which cluster and project you are pointed at before you run it. If you cannot explain what it does, ask. If it is a destructive command, ask for it to be reviewed and run by someone who owns the system.

The third is comparing loudly with your last job. "At my old place we did it differently" may be true and is nearly always unhelpful in the first months. Say instead "I have seen another approach to this; would it be useful to hear how it worked?" once you have earned the question.

## Safety habits on an estate you do not know

You are going to have several clusters, several cloud projects and perhaps several accounts, and the names will blur. The habit that protects you is dull and very effective: before you act, confirm where you are. In Kubernetes, that means the context. Check it, and pin it on every command you run, so that a stale default cannot send a delete to the wrong place.

```bash
kubectl config get-contexts
kubectl config current-context
```

The first command lists every context in your kubeconfig, with a star next to the current one. The second prints the current one. In scripts, add a guard that warns you when the current context is not the one you meant, and then pin the context on each command anyway. The guard does not stop anything; it tells you something is off, and the pinning is what keeps you safe.

```bash
[ "$(kubectl config current-context)" = kind-lab ] || echo "WARNING: current context is not kind-lab" >&2
kubectl --context kind-lab get namespaces
```

Do the same with cloud projects and accounts: look at which one the CLI is using before you change anything, and prefer an explicit flag over a default you set last week. When you do not know, ask. Nobody has ever been told off for confirming the target first.

## Hands-on exercises

Run these in Lab A. Exercises 2 and 3 read the cluster in Lab B, where the context is `kind-lab`. All of them are read-only against the cluster, and everything else stays in a folder under your home directory. The commands work in zsh and bash. The outputs below are illustrative, because your files, dates and cluster will differ.

1. **Create the folder, the system map and the glossary.**

   ```bash
   NOTES_DIR=~/new-job
   mkdir -p "$NOTES_DIR"
   cat > "$NOTES_DIR/system-map.md" <<'EOF'
   # System map

   ## System: (name)

   - Runs where: (environment, platform, region)
   - Owner: (team or person, how to reach them)
   - How a change reaches production: (merge, pipeline, promotion, rollout, in order)
   - Dashboards and runbooks: (links)
   - Not sure about: (questions to ask)
   EOF
   cat > "$NOTES_DIR/glossary.md" <<'EOF'
   # Glossary

   | Term | Meaning | Explained by | Date |
   | ---- | ------- | ------------ | ---- |
   EOF
   ls -l "$NOTES_DIR"
   ```

   Expected (illustrative; sizes and dates differ):

   ```text
   total 8
   -rw-r--r-- 1 you you 112 Dec  3 10:00 glossary.md
   -rw-r--r-- 1 you you 330 Dec  3 10:00 system-map.md
   ```

   If you see something else: if the folder is empty, the heredoc did not run, so check that the closing `EOF` is alone on its line with nothing before it. If you are told you have no permission, check that `~` is your home directory with `echo ~`.

2. **Run a context-safety drill in the lab.** It only lists contexts and reads namespaces.

   ```bash
   LAB_CONTEXT=kind-lab
   kubectl config get-contexts
   kubectl config current-context
   [ "$(kubectl config current-context)" = "$LAB_CONTEXT" ] || echo "WARNING: current context is not $LAB_CONTEXT; every command below pins --context $LAB_CONTEXT" >&2
   kubectl --context "$LAB_CONTEXT" get namespaces
   ```

   Expected (illustrative; names, ages and extra namespaces differ):

   ```text
   CURRENT   NAME        CLUSTER     AUTHINFO    NAMESPACE
   *         kind-lab    kind-lab    kind-lab
   kind-lab
   NAME                 STATUS   AGE
   default              Active   2d
   kube-node-lease      Active   2d
   kube-public          Active   2d
   kube-system          Active   2d
   ```

   If you see something else: if the star is next to another context, or the `WARNING` prints, the drill has worked, because the final command still pinned `kind-lab` and read the right cluster. Switch your default only if you mean to. If `kind-lab` is missing from the list, the lab cluster is not set up; follow [[learn/lab-setup|Start 01: Set up your lab (and the homelab ladder)]]. A connection error means the cluster is not running; start it and try again.

3. **Map what runs in the lab cluster into the system map.** Read-only: it only lists workloads, and the output is indented four spaces so the Markdown file shows it as a block.

   ```bash
   NOTES_DIR=~/new-job
   {
     echo
     echo "## Lab cluster workloads ($(date +%F))"
     echo
     kubectl --context kind-lab get deployments,statefulsets,daemonsets -A -o wide | sed 's/^/    /'
   } >> "$NOTES_DIR/system-map.md"
   tail -n 8 "$NOTES_DIR/system-map.md"
   ```

   Expected (illustrative; a fresh kind cluster shows mostly system components):

   ```text
   ## Lab cluster workloads (2026-12-03)

       NAMESPACE     NAME                      READY   UP-TO-DATE   AVAILABLE   AGE   CONTAINERS   IMAGES
       kube-system   deployment.apps/coredns   2/2     2            2           2d    coredns      registry.k8s.io/coredns/coredns:v1.xx.x
       NAMESPACE     NAME                         DESIRED   CURRENT   READY   ...
       kube-system   daemonset.apps/kube-proxy    1         1         1       ...
   ```

   Now read it and fill in the gaps by hand: for each workload, who owns it and how a change reaches it. In a fresh lab the honest answer is often "me, by `kubectl apply`", which is a good contrast to write down against a real estate.

   If you see something else: if the file shows an error message instead of a table, the cluster was unreachable, so remove that section and run the exercise again. If you see more workloads than expected, that is fine, because you or an earlier lesson created them.

4. **Write a 30-60-90 plan with dated checkpoints.**

   ```bash
   NOTES_DIR=~/new-job
   START=$(date +%F)
   D30=$(date -d "+30 days" +%F 2>/dev/null || date -v+30d +%F)
   D60=$(date -d "+60 days" +%F 2>/dev/null || date -v+60d +%F)
   D90=$(date -d "+90 days" +%F 2>/dev/null || date -v+90d +%F)
   cat > "$NOTES_DIR/plan-30-60-90.md" <<EOF
   # 30-60-90 plan (started $START)

   ## By day 30 ($D30)
   - First small change merged through the real pipeline
   - System map and glossary kept up to date
   - One week of on-call shadowing logged

   ## By day 60 ($D60)
   - One small thing owned end to end
   - One document I used, corrected and reviewed

   ## By day 90 ($D90)
   - Check-in with my manager, plan and results in writing
   - Agreed: what I own by day 180
   EOF
   cat "$NOTES_DIR/plan-30-60-90.md"
   ```

   Expected (illustrative; your dates are 30, 60 and 90 days after today):

   ```text
   # 30-60-90 plan (started 2026-12-03)

   ## By day 30 (2027-01-02)
   - First small change merged through the real pipeline
   ...
   ```

   If you see something else: if a date is empty, your `date` supports neither form, so type the date by hand. If the file contains the literal text `$START`, the heredoc delimiter was quoted; use a bare `EOF` as shown, because here the variables are meant to expand. Replace the example items with the ones you agree with your manager.

5. **List the questions to ask in week one, save them and count them.**

   ```bash
   NOTES_DIR=~/new-job
   cat > "$NOTES_DIR/week-one-questions.md" <<'EOF'
   1. Which systems do I need access to this week, and who approves each one?
   2. What is the route from a merge to production for the main service?
   3. Who is on call now, and when can I shadow them?
   4. Which document do people trust most, and which should I not rely on?
   5. What does a good first month look like to you?
   6. Which production actions need a second person, and which need an approval?
   EOF
   wc -l "$NOTES_DIR/week-one-questions.md"
   ```

   Expected: `6 /home/you/new-job/week-one-questions.md` (the path will show your own home directory).

   If you see something else: a count of 0 means the file was not written, so check the heredoc again. Add questions that matter in your job, then aim to get each one answered by the end of the week and tick it off.

## Common mistakes

- Changing things before you understand them. They bite because the odd-looking part often has a reason you have not met yet. Keep a list of what looks wrong, and raise it after a few months with evidence.
- Running a command from chat without checking the target. It bites because the command was written for someone else's context. Read it, understand it and confirm the context and project first.
- Relying on the default context. It bites because the default is whatever you used last. Pin `--context` on every command, and for Helm use `--kube-context`.
- Keeping the map in your head. It bites because you will forget what surprised you within weeks. Write it as you go and keep it in a file you own.
- Skipping the shadowing. It bites because your first real page will then also be your first sight of how the team responds. Shadow, and log what you see.
- Waiting for the check-in to find out how you are doing. It bites because silence is not feedback. Ask early and ask again, and write down what you agree.
- Taking on too much because you want to impress. It bites because three half-done things cost more trust than one finished thing. Own one small thing and finish it.

## Check your understanding

1. What three questions do you answer for every system when you map it?
2. Why is the first change best made through the real pipeline, even if it is tiny?
3. What do you do during an on-call shadowing week, and what do you not do?
4. Why pin `--context kind-lab` on every command, even when the current context already matches?
5. Name two things you should hold off on in the first months, and say why.
6. What do you bring to a 90-day check-in, and what do you leave it with?

> [!question]- Answers
>
> 1. What runs where, who owns it, and how a change reaches production.
> 2. It teaches you the real route: branching, review, CI, approval, deploy and verification. A tiny change keeps the risk low while you learn it.
> 3. You watch the alerts, join the handovers, read the incident channel and keep a log of what the primary did and which runbooks they used. You do not act on production unless someone asks you to.
> 4. The current context is whatever you used last, and it can change between two commands or two terminals. Pinning makes each command say where it goes, so a stale default cannot send it to the wrong cluster. The warning guard only tells you; the pin protects you.
> 5. Any two of: rewriting things you do not understand yet, because there may be a reason you have not met; running commands found in chat in production, because they were written for another context; comparing loudly with your last job, because it costs goodwill before you have earned the right.
> 6. Your plan with results against each line, what slipped and why, and what you want next. You leave with what is going well, what to change and what you will own by about day 180, agreed in writing.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/finding-and-working-with-a-mentor|Career 14: Finding and working with a mentor]]. Next optional lesson: [[learn/feedback-one-on-ones-and-owning-your-growth|Career 16: Getting feedback, using your 1:1s and owning your growth]].

The manager's side of the same three months: [[management/onboarding-engineers]] and [[management/first-90-days-as-em]]. Back to [[learn/index|the learning path]].

## Sources

- Kubernetes documentation, kubectl reference (https://kubernetes.io/docs/reference/kubectl/): `config get-contexts`, `config current-context`, the `--context` flag and `get`.
- Internal notes: [[management/onboarding-engineers]] and [[management/first-90-days-as-em]].

Not re-checked on 2026-12-03: the kubectl documentation link and the commands above were not run for this page, and the outputs are illustrative.
