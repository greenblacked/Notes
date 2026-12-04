---
title: "Career 24: Preparing for DevOps and SRE interviews with labs"
description: "Drill live troubleshooting against a blind fault, a timed take-home, a design round and a story bank, with a six-week routine and a practice log."
type: guide
tags:
  - learning
  - career
  - reliability
  - kubernetes
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 6 to 8 h spread over several weeks (an estimate, not measured) | You need: [[learn/becoming-a-middle-devops-engineer#Interviews|Career 01: the Interviews section]], [[learn/troubleshooting-method|Incidents 01: A troubleshooting method]], [[learn/kubernetes-probes-resources-and-debugging|Kubernetes 05: Probes, resources and a pod debugging playbook]] and [[learn/designing-for-failure-a-system-design-drill|Career 19: Designing for failure with a system design drill]] | Lab: Lab B (context `kind-lab`) from [[learn/lab-setup|Start 01: Set up your lab]] for the live drill, plain Lab A tools for the take-home; no cloud resources

> [!info] What was run, and what only read
> The Bash scripts in exercises 5 and 6 were syntax-checked and run on one machine without Kubernetes or Git, and the outputs shown for them are illustrative. The `kubectl` steps and the planting script in exercises 2 to 4, and the `git` steps in exercise 5, were not run for this page, so treat every output as illustrative: names, ages and wording differ between Kubernetes versions. Company interview formats vary and were not verified; anything said about how an employer scores or runs a round is an example. The six-week length and the hours are suggested defaults, not measurements. Every `kubectl` command that touches the cluster pins `--context kind-lab`.

> [!warning] Not legal or HR advice
> What you may do with an employer's take-home brief, and what you may say about a past employer, is set by the terms you were given and by your contract. This page is general guidance. When a term is unclear, ask the recruiter in writing, and consider professional advice for anything involving a contract or a dispute.

An interview is a rehearsal of how you think, performed for a stranger who is also timing you. Nobody can check the whole of your working life in a few hours, so each round samples one slice: how you diagnose, how you scope, how you design, how you talk about what went wrong. Preparing means finding out which slice each round takes and practising that slice under similar conditions, not reading more.

[[learn/becoming-a-middle-devops-engineer#Interviews|Career 01]] already gives you what is scored, a scenario bank, the shape of a design answer, STAR and a four-criterion rubric. This lesson does not repeat them. It adds per-format drills, a way to practise narrating while you work against a fault you did not choose, a method for take-homes, an answer that designers forget, a story bank and a routine that leaves a written record.

In the middle sits a candidate preparing for a platform role whose first month of practice went badly in four small ways. Their mistakes are ordinary, which is why they are worth reading.

## What you will learn

- Which skill each interview format samples, and how to weigh your time between formats for the role you want.
- How to narrate a live troubleshooting round with a card, against a fault planted by a script you have not read.
- How to treat a take-home as a scoping exercise, with a cut list, a README that has been run on a clean clone and an honest account of time spent.
- What to add to a design answer beyond the failure modes you already know: clarifying questions, a time split and the thing you would not build.
- How to build a story bank without leaking an employer, and how to keep a practice log and a scoring habit you can trust.

## Five formats, five different things being scored

Teams mix these differently, and some skip a few. The table is a map of what each tends to sample, not a description of any one employer.

| Format                  | What it mostly samples                            | What you can prepare                                                | Common trap                                      |
| ----------------------- | ------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------ |
| Live troubleshooting    | Method under observation, calm, communication     | Narration card, a blind-fault lab, kubectl and shell fluency        | Fixing before stating a hypothesis; going silent |
| System design           | Requirements, trade-offs, failure thinking        | Time split, capacity arithmetic, a managed against self-hosted view | Drawing boxes before asking a question           |
| Take-home               | Scoping, judgement, how you leave work for others | A cut list, a README that works from a clean clone                  | Building beyond the brief and missing the cap    |
| Behavioural             | Ownership, learning from mistakes, collaboration  | Five or six stories with a number and a lesson each                 | A story that is all "we" or leaks the employer   |
| Debug follow-up or pair | Reading unfamiliar code or config, humility       | Reading logs and diffs aloud, asking for the thing you cannot see   | Guessing rather than asking for read-only data   |

Two decisions come before any practice. The first is the role target. An SRE role tends to weigh incident reasoning, SLOs and failure analysis; a platform role weighs design, developer experience and API shape; a general DevOps role weighs breadth and delivery. These are tendencies, and the job advertisement is better evidence than my summary. If the advert says on-call and error budgets, put more weeks into troubleshooting and design. If it says internal platform and golden paths, put more into design and the take-home.

The second is the cost of a take-home against live rounds. A take-home eats hours you could spend on drills, and it is the format where extra effort is least visible and most likely to be wasted. Some teams prefer a live session to a take-home for exactly that reason, and the interviewer's side of the argument is in [[management/hiring-devops-engineers|Hiring DevOps engineers]]. When you have a choice of format, I would ask the recruiter what each stage is for and how much time it expects, then decide. Do not assume a cap: the brief states one or it does not.

## Narrating a live troubleshooting round

The method is the one in [[learn/troubleshooting-method|Incidents 01]]: state the symptom, rank hypotheses, make a prediction that could fail, choose the cheapest check, change one thing. A live round adds three problems. You must say it aloud, so thinking and talking compete. A clock is running. And the interviewer controls what you are allowed to touch.

Settle the third problem first, in the first minute: ask whether you may change anything or only read, and whether you can see the config. In a round that allows reads only, a good answer ends with the change you would make, why you would make it and how you would undo it. In a round that lets you change things, you still state the hypothesis before the change. It is a decision point, and the right default is to ask for read-only access first and widen it when your evidence calls for it, as you would on a shared system.

### The narration card

A card keeps your sentences in order when your head is busy. Fill it in aloud, in this order:

```text
SYMPTOM (one sentence: who, what, since when):
FIRST READ-ONLY CHECK (command, and what each result would tell me):
H1 (most likely)  predicts: ...   cheapest disproof: ...
H2                predicts: ...   cheapest disproof: ...
H3                predicts: ...   cheapest disproof: ...
CHANGE (only after a check supported one hypothesis):
  what, why, how I would verify, how I would undo:
WHAT I DO NOT KNOW YET:
```

A bad opening sounds like this: "Pods are unhappy, I'd probably bump the memory limit and restart." It names a fix before any evidence, and a restart destroys information. A better opening sounds like this: "Checkout returns errors for everyone since about ten minutes ago. First I would read the Pod list and the Service's endpoints, with no changes. If the Pods are Running but not Ready I expect a probe or startup problem; if they are Ready but the Service has no endpoints I expect a selector mismatch; if both look healthy I move to the port and the network path." That is three hypotheses, each with a prediction that could be wrong.

### Two checks and what they look like

Suppose the fault is a readiness probe pointed at a path the server does not have. Illustrative output, for a Deployment called `shop` in a namespace `iv-lab`:

```text
$ kubectl --context kind-lab -n iv-lab get pods
NAME                   READY   STATUS    RESTARTS   AGE
shop-6d8f9c7b5-4xk2p   0/1     Running   0          3m
shop-6d8f9c7b5-q7lzv   0/1     Running   0          3m
```

`Running` with `0/1` means the container is alive and the readiness probe is failing. That is what the card's H1 predicted, and the cheapest next check is the events:

```text
$ kubectl --context kind-lab -n iv-lab describe pod shop-6d8f9c7b5-4xk2p | tail -n 4
  Type     Reason     Age                From     Message
  ----     ------     ----               ----     -------
  Normal   Started    3m                 kubelet  Started container web
  Warning  Unhealthy  4s (x30 over 3m)   kubelet  Readiness probe failed: HTTP probe failed with statuscode: 404
```

A 404 from a probe says the server answered and does not have that path, which is different from a refused connection, which says nothing is listening. Saying that distinction aloud is worth more than the next command. The wording of these messages changes between Kubernetes versions, so read yours, and check the debugging pages listed in Sources.

### Habits that cost points

Asking for a hint within the first two minutes can read as having no method. Asking for a piece of data ("may I see the Service's endpoints?") shows one. Fixing before you state a hypothesis hides your reasoning even when the fix works. Going silent for a minute while you read is fine if you say "reading the events, back in a moment", and unnerving if you do not. And the opposite fault, narrating every keystroke, buries the useful sentences, so narrate decisions and results, not typing.

For practice you need a fault you did not choose. If you plant it yourself, you already know the answer and you are rehearsing a performance. [[learn/case-file-debugging-a-production-style-failure|Career 18]] keeps its lab blind by having you apply manifests without reading them. Exercise 2 here goes a step further with a script that picks one of three faults at random and seals the answer in a file you do not open until the timer stops. The write-up afterwards can use the case-file headings from that lesson: symptom, timeline, hypotheses, dead ends, handover.

## The take-home: scope is the skill

A take-home is a scoping test wearing a coding test's clothes. Reviewers often read many submissions, and many run large; the ones that stand out tend to be small and honest: they do what was asked, run first time, state their assumptions and say what was left out.

Work in this order.

1. Read the brief twice. On the second pass write each requirement as a numbered line, and each ambiguity as a question. If the employer invites questions, send them early and in one message. If not, write the assumption you made in the README.
2. Time-box before you start. If the brief gives a cap, follow it. If it does not, ask, and if nobody answers, choose a cap, write it down and keep to it.
3. Write the cut list now, while you are fresh: what you will not build, in priority order, so that when time runs short you cut by plan.
4. Build the smallest thing that satisfies every numbered requirement, then stop and run it.
5. Write the README for a stranger: what it is, how to run it from nothing, what the expected output looks like, the assumptions, the decisions with their trade-offs, what you did not do and how long you actually spent.
6. Clone your own repository into a new directory and follow the README literally. This step finds the missing file, the hard-coded path and the tool you forgot you had installed.

Secure defaults are part of the grade, and cost nothing: no secrets or tokens in the repository (use an obviously fake example value and a note), pinned image tags, non-root containers, requests and limits, and least privilege in anything IAM-shaped. Run the checks that fit the kit: `terraform validate` after `terraform init -backend=false`, `helm lint`, `kubeconform` on rendered manifests, `yamllint`, `shellcheck`. Exercise 5 wraps these in one script that skips what you do not have installed.

Two decision points come up in nearly every take-home. Going beyond the brief is tempting because extra work looks like enthusiasm; I would stop at the ask and put the extras in a short "next" list in the README, because a reviewer who has to read three modules you were not asked for will score the ones you were. Plain manifests against a chart is the other. If the brief wants one service in one environment, plain manifests with a small Kustomize or Make target are easier to read; if it mentions several environments or reuse, a chart earns its keep ([[learn/helm-basics-and-capstone|Kubernetes 06]]). Say which you chose and why. For the write-up shape, [[learn/writing-a-safe-change-plan|Career 09]], [[learn/reading-and-writing-an-rfc-for-a-risky-change|Career 23]] and [[learn/writing-runbooks-and-technical-docs|Career 04]] cover the structures worth borrowing.

> [!warning] The brief and your answer are not yours to publish by default
> Many employers ask candidates not to share the brief or the solution, and some are strict about it. Keep your practice repository private, do not post a real company's exercise on a public profile, and read the terms before you add it to a portfolio. For the portfolio itself, build your own invented exercise instead ([[learn/portfolio-and-homelab-evidence-habit|Career 12]]). This is not legal advice.

## Whiteboard design, with only the interview layer

The content of a design answer (failure-mode tables, timeouts, retries, idempotency, disruption budgets) is in [[learn/designing-for-failure-a-system-design-drill|Career 19]], and the capacity arithmetic is in [[learn/becoming-a-middle-devops-engineer#Interviews|Career 01]]. Do not rebuild either here. What an interview adds is a clock, a listener and a habit to unlearn: drawing before asking.

Clarifying questions are a scored skill, so ask the ones that change the design: how many users or requests, what is the availability target, what data must never be lost, who operates it, what is the budget, what already exists. Write the answers on the board where you can point at them. One suggested split for a 45-minute round:

| Minutes | Phase                                  | What you leave on the board                           |
| ------- | -------------------------------------- | ----------------------------------------------------- |
| 6       | Clarify                                | Numbered requirements and constraints                 |
| 5       | Estimate                               | Load, storage and growth, with units                  |
| 10      | Sketch                                 | Boxes and arrows for the simple version first         |
| 12      | Failure modes                          | What breaks, what the user sees, what you do about it |
| 7       | Operate                                | Signals, alerts, rollout, rollback, cost              |
| 5       | What I would not build, then questions | A short list with reasons                             |

For a 30-minute round, shorten the sketch and the failure phase and keep every heading. The split is a default I would adjust, not a rule.

### What I would not build

The last phase is the one candidates skip. Name two or three things the design does without, and why: a second region until the availability target needs it, a service mesh, a custom controller where a managed feature would do. Say what number would make you add each one. It shows judgement about cost and operational load, which is the thing a platform team hires for, and it is hard to fake.

### Managed against self-hosted, said out loud

Interviewers often probe "would you run that yourself?". A reasoned answer lays out the deciding facts and picks one, with the conditions that would change it.

| Question                 | Managed service                                    | Self-hosted                                                                   |
| ------------------------ | -------------------------------------------------- | ----------------------------------------------------------------------------- |
| Who patches and upgrades | The provider, on its schedule                      | You, on yours                                                                 |
| What you can see         | What the provider exposes                          | Everything, which you must then watch                                         |
| Cost shape               | Pay for convenience, often by usage                | Pay in engineer time and spare capacity                                       |
| Exit                     | Depends on export formats and API lock-in          | Depends on how much you customised                                            |
| Fits when                | The team is small and the feature is not your edge | You need control, a feature the service lacks, or a constraint it cannot meet |

A defensible default is managed unless one of the last-row reasons holds. Say so, because it shows you count the on-call cost of a database nobody on the team wants to be paged for. Another candidate could pick the opposite for good reasons, and the interviewer is scoring the reasons.

## Stories you can tell in two minutes

[[learn/becoming-a-middle-devops-engineer#Interviews|Career 01]] defines STAR and asks for four or five stories. Build six, one per competency, so a question does not catch you with a gap:

| Competency     | Raw material                                                                                        |
| -------------- | --------------------------------------------------------------------------------------------------- |
| An incident    | A postmortem you wrote or took part in ([[learn/on-call-incidents-and-postmortems\|Incidents 02]])  |
| A disagreement | A review or design argument, and how it ended ([[learn/pull-requests-and-code-review\|Git 03]])     |
| A mistake      | Something you broke or got wrong and what changed afterwards                                        |
| An improvement | A before and after with one number                                                                  |
| Teaching       | A runbook, a demo or a session ([[learn/giving-a-tech-talk-or-demo\|Career 05]])                    |
| Saying no      | A request you declined or reshaped ([[learn/working-with-product-teams-and-developers\|Career 08]]) |

The wins log from [[learn/feedback-one-on-ones-and-owning-your-growth|Career 16]] is the best source, since it was written near the time. [[learn/finding-and-working-with-a-mentor|Career 14]] helps you choose which stories to test on someone else. If your own history is thin, use lab or open-source work and say so, or learn the shape of an incident from a public report ([[learn/learning-from-public-incident-reports|Career 11]]) and describe it as what you learned from reading it, never as something you lived.

Four rules for each story. Anonymise: no employer, customer, colleague or internal hostname, and ask a colleague before you tell a story that is mostly about their decision. Include one number you can stand behind, even a small one ("the alert fired four times in the week before, none in the month after"), and do not invent one. Say what you would do differently, since the answer to that question is often what an interviewer remembers. And speak in the first person singular for your part, because "we" hides what you did.

## A six-week routine and the log that keeps it honest

Spacing, retrieval and timed drills are covered in [[learn/study-system-retrieval-and-deliberate-practice|Career 02]], and the practice-score log mechanics in [[learn/certification-study-plans-with-lab-drills|Career 13]]. This routine is those ideas aimed at interviews. Six weeks is a default to stretch or shrink, not a finding.

| Week | Troubleshooting narration            | Design drill                       | Take-home session                | Stories (timed)                | Scored mock               |
| ---- | ------------------------------------ | ---------------------------------- | -------------------------------- | ------------------------------ | ------------------------- |
| 1    | One blind fault, 20 minutes          | Read Career 19 again               | Read two briefs, write cut lists | Draft two stories              | None, just the log set up |
| 2    | One blind fault, new type            | One 45-minute paper design         | None                             | Two stories to about 2 minutes | None                      |
| 3    | One blind fault, read-only round     | One design, say "not built"        | One timed take-home              | Stories three and four         | One, second scorer        |
| 4    | One blind fault with a second person | One design, 30 minutes             | Clean-clone and README review    | Stories five and six           | One                       |
| 5    | One blind fault, any type            | One design, managed or self-hosted | None                             | All six, in random order       | One, different scorer     |
| 6    | Rest, then one                       | One                                | None                             | Weakest two                    | One, then stop            |

Keep one row per session in a practice log: date, format, minutes, the four rubric scores, who scored, and one fix for next time. The fix column is what turns a log into a routine. Exercise 1 sets it up.

## Scoring yourself without flattering yourself

Self-scoring drifts upward. You know what you meant, so you read your meaning into what you said. Two defences work. A second scorer, even a friend who knows less than you, hears what was actually said; give them the Career 01 rubric and ask for a sentence of evidence per score. And ask them for the weakest moment, not for feedback in general: "when did I sound least sure?" or "where did you lose the thread?" People answer that question more honestly than "how was it?".

A row of all 4s with no second scorer is not evidence of readiness, only of an easy marker. When the same criterion stays at 2 for three sessions, change the drill and not the effort. A low method score means you are still guessing, so drill the card until the predictions are written before the commands. A low communication score usually means you are explaining too late, so practise saying the hypothesis at the moment you form it. A low technical score is a gap for the labs, not for another mock.

If you use an AI assistant as a practice interviewer, check its answers against the lab and the documentation, as Career 01 warns; it can be confidently wrong about commands and about what an interviewer would expect.

## One candidate's four bad weeks, and what they changed

This account is invented, and its timings are the story's own, not measurements. The candidate was a middle engineer preparing for a platform role at a mid-sized company, with a live troubleshooting round, a design round, a take-home and a behavioural round.

### Week 1: a mock that found the habit

A friend planted a fault with a one-line change and watched. The candidate saw Pods that were Running but not Ready and, within thirty seconds, edited the probe path. It worked. The friend scored method a 2. Nothing had been said before the edit, so the friend could not tell whether it was skill or luck, and a real interviewer would have been in the same position. The candidate had also changed the live object before reading the events, so the evidence of what was wrong was gone.

The decision was whether to keep practising against faults the friend chose. They moved to a script that picks the fault at random and seals the answer, with the narration card on the desk. The cost was twenty minutes of setup and some irritation at the sealed file.

### Week 2: a take-home that grew

The brief asked for a small service deployed to Kubernetes with a Makefile and a README. The candidate had no cap in the brief and did not ask. They built a Helm chart, then a Terraform module for the cluster, then a pipeline. It took about nine hours, and the README described run steps that depended on a tool installed on their machine only. A clean-clone test the night before submitting showed it did not run.

Two decisions here were wrong, and one was right. Going beyond the brief and not asking about time were wrong. Running the README on a clean clone was right, and it saved the submission. They cut the Terraform and the pipeline into a "next" list, fixed the README and wrote a "time spent" line that said what it had cost. They kept the chart, because the brief mentioned two environments.

### Week 3: a story that was not theirs to tell

The incident story the candidate had prepared named the previous employer's product, a customer's size and an internal hostname, and described a colleague's wrong command in detail. A second reader flagged it. They rewrote it without any of those, asked the colleague whether the account was fair (it was not, entirely) and added the part where they had approved the change in review. The story got shorter and more honest.

### Week 4: the all-4s log

Apart from the friend's 2 in week one, their own scores for the four weeks were 3s and 4s. A second scorer in week four gave a design mock 2s on framing and method: the candidate had drawn first and asked nothing. The scorer column, which had mostly said "self", now earned its place, and the fix for the next session was one line: write numbered requirements before touching the pen. The four bad weeks cost several evenings. A bad final round would have cost far more.

### What would change on a second try

They would ask about the take-home cap in the first email, and they would line up a second scorer for every mock, not only the first one.

## Where a mock stops matching the real round

A mock cannot reproduce a stranger's silence, which is its own pressure; the interviewer may say nothing while reading, and you will fill the gap. It cannot reproduce the interviewer's own stack, so a cluster fault in your lab says nothing about their Nomad or their mainframe. It cannot reproduce nerves, which change how well you retrieve what you know. And a lab with three planted faults covers the faults you thought of: the real round will bring a fourth. What you can build is a method that survives not knowing, and the habit of saying so aloud.

## Skip the six weeks when the process is one conversation

Do not spend six weeks on this for a role where the process is a single conversation with a hiring manager. Read the job, ask the recruiter what the stages are, and spend the time on the stages that exist. Do not run the blind drill on a day you are already tired or anxious, because a bad session teaches the wrong lesson; do it when you can think. And do not use a real company's take-home or incident as practice material: use invented ones, which also keeps you out of confidentiality trouble.

## Hands-on exercises

Run these in a zsh or Bash shell. The `kubectl` steps are for Lab B and pin `--context kind-lab`. No step uses cloud resources. Outputs are illustrative.

1. **Set up the workspace and the practice log.**

   ```bash
   WORK="$(mktemp -d)" && : > "$WORK/.iv-lab"
   mkdir -p "$WORK/sealed" "$WORK/stories" "$WORK/takehome-sample"
   LOG="$WORK/practice-log.csv"
   echo "date,format,minutes,framing,method,accuracy,communication,scorer,fix_next_time" > "$LOG"
   logrow() {
     if [ "$#" -ne 9 ]; then echo "logrow needs 9 fields: date format minutes framing method accuracy communication scorer fix" >&2; return 1; fi
     printf '%s,%s,%s,%s,%s,%s,%s,%s,%s\n' "$@" >> "$LOG"
   }
   logrow 2026-12-03 troubleshooting 22 3 2 3 3 friend "state the hypothesis before the first change"
   column -s, -t < "$LOG" 2>/dev/null || cat "$LOG"
   echo "workspace: $WORK"
   ```

   Expected output (illustrative):

   ```text
   date        format           minutes  framing  method  accuracy  communication  scorer  fix_next_time
   2026-12-03  troubleshooting  22       3        2       3         3              friend  state the hypothesis before the first change
   workspace: /tmp/tmp.k3Jx9aQ2Ld
   ```

   Replace the example row with your own sessions as you go; it is shown so you see the shape. If you see something else: `logrow needs 9 fields` means a value with spaces was not quoted, so quote the last field. Keep this shell open, because later steps use `$WORK`, `$LOG` and `logrow`.

2. **Seal a blind fault in the lab.** The script below plants one of three faults at random in a practice namespace and writes the answer to a file you do not open. Create the namespace, write the script, run it and do not read the file or the script body after writing it. The script refuses any context other than `kind-lab`, never defaults to one, and hides every `kubectl` message so the output does not reveal the fault. Every fault takes the same time to plant (the script always waits the same 20 seconds at the end), so the run time gives nothing away either.

   ```bash
   kubectl --context kind-lab create namespace iv-lab
   cat > "$WORK/plant.sh" <<'EOF'
   #!/usr/bin/env bash
   set -Eeuo pipefail
   if [ "$#" -ne 3 ]; then echo "usage: plant.sh <kube-context> <namespace> <seal-dir>" >&2; exit 2; fi
   CTX="$1"; NS="$2"; SEAL="$3"
   [ "$CTX" = kind-lab ] || { echo "refusing: this drill only plants into kind-lab" >&2; exit 1; }
   kubectl config get-contexts -o name | grep -qx -- "$CTX" || { echo "context $CTX not found" >&2; exit 1; }
   [ -d "$SEAL" ] || { echo "seal dir $SEAL does not exist" >&2; exit 1; }
   k() { kubectl --context "$CTX" "$@"; }
   k get namespace "$NS" > /dev/null

   k -n "$NS" apply -f - > /dev/null <<'YAML'
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: shop
   spec:
     replicas: 2
     strategy:
       type: Recreate
     selector:
       matchLabels:
         app: shop
     template:
       metadata:
         labels:
           app: shop
       spec:
         securityContext:
           runAsNonRoot: true
           seccompProfile:
             type: RuntimeDefault
         containers:
           - name: web
             image: nginxinc/nginx-unprivileged:1.27-alpine # example tag; pin the one you use
             ports:
               - containerPort: 8080
             readinessProbe:
               httpGet:
                 path: /
                 port: 8080
               periodSeconds: 3
             resources:
               requests:
                 cpu: 20m
                 memory: 32Mi
               limits:
                 memory: 64Mi
             securityContext:
               allowPrivilegeEscalation: false
               capabilities:
                 drop: ["ALL"]
   ---
   apiVersion: v1
   kind: Service
   metadata:
     name: shop
   spec:
     selector:
       app: shop
     ports:
       - port: 80
         targetPort: 8080
   YAML
   k -n "$NS" rollout status deploy/shop --timeout=180s > /dev/null

   case $((RANDOM % 3)) in
     0) NAME=selector
        k -n "$NS" patch svc shop -p '{"spec":{"selector":{"app":"shopp"}}}' > /dev/null ;;
     1) NAME=probe-path
        k -n "$NS" patch deploy shop --type=json -p '[{"op":"replace","path":"/spec/template/spec/containers/0/readinessProbe/httpGet/path","value":"/healthz"}]' > /dev/null ;;
     *) NAME=target-port
        k -n "$NS" patch svc shop --type=json -p '[{"op":"replace","path":"/spec/ports/0/targetPort","value":8081}]' > /dev/null ;;
   esac
   sleep 20
   printf '%s\n' "$NAME" > "$SEAL/answer.txt"
   chmod 600 "$SEAL/answer.txt"
   echo "planted. Symptom: http://shop.$NS.svc is not answering. Open nothing else; start your timer."
   EOF
   /usr/bin/env bash "$WORK/plant.sh" kind-lab iv-lab "$WORK/sealed"
   ```

   Expected output (illustrative):

   ```text
   namespace/iv-lab created
   planted. Symptom: http://shop.iv-lab.svc is not answering. Open nothing else; start your timer.
   ```

   If you see something else: `refusing` means the first argument was not `kind-lab`; the script is deliberately strict. `context ... not found` means the kind cluster is not running or has another name. A hang during rollout means the node cannot pull the image, in which case load the image into kind yourself and run the script again. If you glimpsed the answer, run `kubectl --context kind-lab delete namespace iv-lab`, create it again and replant; a spoiled fault trains nothing.

3. **Drill with the card, against the clock.** Copy the card from the narration section into a file, set a 20-minute timer, and work the fault aloud. Read-only first: `get`, `describe` and `logs` only until a check supports a hypothesis. The symptom check, which changes no existing object but creates a short-lived Pod, is:

   ```bash
   cat > "$WORK/card.txt" <<'EOF'
   SYMPTOM:
   FIRST READ-ONLY CHECK:
   H1 predicts / cheapest disproof:
   H2 predicts / cheapest disproof:
   H3 predicts / cheapest disproof:
   CHANGE (what, why, verify, undo):
   WHAT I DO NOT KNOW YET:
   EOF
   START="$(date +%s)"
   kubectl --context kind-lab -n iv-lab run probe --image=curlimages/curl:8.10.1 --restart=Never --rm -i --overrides='{"spec":{"securityContext":{"runAsNonRoot":true,"runAsUser":65534,"seccompProfile":{"type":"RuntimeDefault"}},"containers":[{"name":"probe","image":"curlimages/curl:8.10.1","securityContext":{"allowPrivilegeEscalation":false,"capabilities":{"drop":["ALL"]}}}]}}' --command -- curl -s -m 3 -o /dev/null -w '%{http_code}\n' http://shop/ || true
   echo "elapsed: $(( $(date +%s) - START )) s"
   ```

   Expected output while the fault is in place (illustrative):

   ```text
   000
   pod "probe" deleted
   elapsed: 6 s
   ```

   A healthy service prints `200`. If you see something else: a `ContainerCreating` wait means the first pull is slow, so give it a minute. `AlreadyExists` for `probe` means an earlier run left the Pod, so delete it with `kubectl --context kind-lab -n iv-lab delete pod probe`. Work the fault from there with the card: `get pods`, `get endpointslices`, `describe`, and a Service and Deployment read only when a hypothesis asks for it.

4. **Reveal, fix, score and log.** When the timer stops, or you have a verified fix, open the sealed file and compare.

   ```bash
   cat "$WORK/sealed/answer.txt"
   ```

   Expected output (illustrative): one of `selector`, `probe-path` or `target-port`.

   Score the session with the four criteria in Career 01, with a second person if you can, and log it:

   ```bash
   logrow "$(date +%F)" troubleshooting 20 3 3 3 2 self "say the hypothesis when I form it, not after the check"
   tail -n 1 "$LOG"
   ```

   Then replant to get another fault. Afterwards write the case file headings from Career 18 for the one you solved: symptom, timeline, hypotheses, dead ends, handover.

   > [!tip]- Spoiler: what each fault tends to look like
   > `selector`: Pods are `1/1 Running` and `kubectl get endpointslices` shows no endpoints for `shop`, because the Service selects a label that no Pod carries. Compare the selector with the Pod labels.
   >
   > `probe-path`: Pods are `Running` but `0/1`, and the events show the readiness probe failing with a 404.
   >
   > `target-port`: Pods are `1/1`, the Service has endpoints, but connections to the Service are refused because it forwards to a port nothing listens on. Compare `targetPort` with the container port.
   >
   > Fixes are one-line patches. Say what you would change, why, how you would check it and how you would undo it, before you make it.

5. **Run a take-home check on a sample repository, then on a clean clone.** The script below checks the things a reviewer notices in the first five minutes. Write it, build a small deliberately flawed sample and run it.

   ```bash
   cat > "$WORK/take-home-check.sh" <<'EOF'
   #!/usr/bin/env bash
   set -Eeuo pipefail
   if [ "$#" -ne 1 ] || [ ! -d "$1" ]; then echo "usage: take-home-check.sh <repo-dir>" >&2; exit 2; fi
   cd "$1"
   FAIL=0
   bad() { echo "FAIL  $*"; FAIL=1; }
   ok() { echo "ok    $*"; }

   [ -f README.md ] || bad "README.md is missing"
   if [ -f README.md ]; then
     for h in assumptions decisions "not done" "time spent"; do
       if grep -qi -- "$h" README.md; then ok "README mentions: $h"; else bad "README does not mention: $h"; fi
     done
   fi

   while IFS= read -r line; do
     img="${line#*image:}"; img="${img//[[:space:]\"\']/}"; img="${img%%#*}"
     last="${img##*/}"
     case "$img" in
       "") bad "unpinned image: empty" ;;
       *@sha256:*) ;;
       *) case "$last" in
            *:latest) bad "unpinned image: $img" ;;
            *:*) ;;
            *) bad "image without a tag: $img" ;;
          esac ;;
     esac
   done < <(grep -rhE --include='*.yaml' --include='*.yml' --include='*.tpl' '^[[:space:]-]*image:[[:space:]]*[^[:space:]]' . 2>/dev/null || true)

   HITS="$(grep -rIlE --exclude-dir=.git -e 'AKIA[0-9A-Z]{16}' -e '-----BEGIN [A-Z ]*PRIVATE KEY-----' -e '(password|secret|token)[[:space:]]*[:=][[:space:]]*[A-Za-z0-9._-]{6,}' . 2>/dev/null || true)"
   if [ -n "$HITS" ]; then
     while IFS= read -r f; do bad "secret-like value in: $f (value not shown)"; done <<< "$HITS"
   else
     ok "no secret-like values found"
   fi

   have() { command -v "$1" > /dev/null 2>&1; }
   if have yamllint; then yamllint -d relaxed . > /dev/null && ok "yamllint" || bad "yamllint"; else echo "skip  yamllint not installed"; fi
   if have shellcheck; then
     SH="$(find . -name '*.sh' -not -path './.git/*' | head -n 50)"
     if [ -n "$SH" ]; then echo "$SH" | xargs shellcheck > /dev/null && ok "shellcheck" || bad "shellcheck"; fi
   else echo "skip  shellcheck not installed"; fi
   if have helm; then
     while IFS= read -r c; do
       if helm lint "$(dirname "$c")" > /dev/null; then ok "helm lint $(dirname "$c")"; else bad "helm lint $(dirname "$c")"; fi
     done < <(find . -name Chart.yaml -not -path './.git/*')
   else echo "skip  helm not installed"; fi
   if have terraform && [ -n "$(find . -name '*.tf' -not -path './.git/*' | head -n 1)" ]; then
     terraform fmt -check -recursive > /dev/null && ok "terraform fmt" || bad "terraform fmt (validate needs terraform init -backend=false first)"
   fi

   if [ "$FAIL" -ne 0 ]; then echo "result: problems found" >&2; exit 1; fi
   echo "result: clean"
   EOF
   mkdir -p "$WORK/takehome-sample/deploy"
   printf '# Sample\n\n## Decisions\nPlain manifests.\n' > "$WORK/takehome-sample/README.md"
   printf 'apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: app\nspec:\n  template:\n    spec:\n      containers:\n        - name: app\n          image: nginx\n          env:\n            - name: example\n              value: "password: example-not-real"\n' > "$WORK/takehome-sample/deploy/app.yaml"
   /usr/bin/env bash "$WORK/take-home-check.sh" "$WORK/takehome-sample"
   ```

   Expected output (illustrative; the exact tool lines depend on what you have installed):

   ```text
   FAIL  README does not mention: assumptions
   ok    README mentions: decisions
   FAIL  README does not mention: not done
   FAIL  README does not mention: time spent
   FAIL  image without a tag: nginx
   FAIL  secret-like value in: ./deploy/app.yaml (value not shown)
   skip  yamllint not installed
   skip  shellcheck not installed
   skip  helm not installed
   result: problems found
   ```

   Fix the sample until it prints `result: clean`, then do what the script cannot: put it in a Git repository, clone that repository into a new directory and follow the README literally.

   ```bash
   REPO="$WORK/takehome-sample"; CLEAN="$(mktemp -d)" && : > "$CLEAN/.iv-lab"
   git -c core.hooksPath=/dev/null -C "$REPO" init -q
   git -C "$REPO" add -A
   git -c core.hooksPath=/dev/null -C "$REPO" -c user.name=lab -c user.email=lab@example.invalid commit -q -m "Add sample"
   git clone -q "$REPO" "$CLEAN/clone"
   /usr/bin/env bash "$WORK/take-home-check.sh" "$CLEAN/clone"
   ```

   Expected: the same result on the clone as in the original. If you see something else: a difference means a file lives only in your working tree, such as an untracked or ignored one, which is exactly what a reviewer would hit. Read the script's output before trusting it as a pass: it checks what is easy to check and says nothing about whether the thing works.

6. **Check your story bank.** Write two invented stories and run the checker. The word limit is a stand-in for about two minutes; measure your own speaking pace and change it.

   ```bash
   printf 'We had repeated alerts on a batch queue. I found the retry loop was the cause, shortened it, and the alert fired 4 times the week before and none the month after. Next time I would add the alert before the fix, not after.\n' > "$WORK/stories/incident.md"
   printf 'A team asked me to open a firewall rule to reports.corp for a quick test. I said no and offered a temporary rule with an expiry. They agreed, and the test finished.\n' > "$WORK/stories/saying-no.md"
   cat > "$WORK/story-check.sh" <<'EOF'
   #!/usr/bin/env bash
   set -Eeuo pipefail
   if [ "$#" -ne 2 ] || [ ! -d "$1" ]; then echo "usage: story-check.sh <dir> <max-words>" >&2; exit 2; fi
   DIR="$1"; MAX="$2"; N=0; FAIL=0
   case "$MAX" in ''|*[!0-9]*) echo "max-words must be a number" >&2; exit 2 ;; esac
   for f in "$DIR"/*.md; do
     [ -e "$f" ] || { echo "no stories in $DIR" >&2; exit 1; }
     N=$((N + 1))
     words="$(wc -w < "$f" | tr -d ' ')"
     num=no; grep -qE '[0-9]' "$f" && num=yes
     diff=no; grep -qiE 'differently|next time' "$f" && diff=yes
     names=ok; grep -qiE '[a-z0-9-]+\.(internal|corp|local|lan)([^a-z0-9-]|$)|[A-Za-z0-9._-]+@[A-Za-z0-9.-]+' "$f" && names=CHECK
     printf '%-14s words=%-4s number=%-3s differently=%-3s names=%s\n' "$(basename "$f")" "$words" "$num" "$diff" "$names"
     if [ "$words" -gt "$MAX" ]; then echo "WARN  $(basename "$f"): over $MAX words"; FAIL=1; fi
     [ "$num" = yes ] || { echo "WARN  $(basename "$f"): no number"; FAIL=1; }
     [ "$diff" = yes ] || { echo "WARN  $(basename "$f"): no 'what I would do differently'"; FAIL=1; }
     [ "$names" = ok ] || { echo "WARN  $(basename "$f"): hostname or address found, anonymise it"; FAIL=1; }
   done
   echo "checked $N stories"
   exit "$FAIL"
   EOF
   /usr/bin/env bash "$WORK/story-check.sh" "$WORK/stories" 300 || echo "fix the warnings above"
   ```

   Expected output (illustrative):

   ```text
   incident.md    words=44   number=yes differently=yes names=ok
   saying-no.md   words=32   number=no  differently=no  names=CHECK
   WARN  saying-no.md: no number
   WARN  saying-no.md: no 'what I would do differently'
   WARN  saying-no.md: hostname or address found, anonymise it
   checked 2 stories
   fix the warnings above
   ```

   Two lines of a real story will be longer than these samples. The checker cannot judge whether a story is good; it catches the four things people forget. If you see something else: `no stories` means the files are not named `*.md`.

7. **Clean up.** Remove only what this lesson created.

   Copy `practice-log.csv` somewhere you keep before running this step, because it is the one file worth keeping. The first command of the block does it for you, into a dated file, and `cp -n` never overwrites a log you kept earlier.

   ```bash
   cp -n "$LOG" "$HOME/practice-log-$(date +%F).csv"
   kubectl --context kind-lab delete namespace iv-lab
   unset -f logrow
   cd "$HOME" && if [ -n "${WORK:-}" ] && [ -f "$WORK/.iv-lab" ]; then rm -rf "$WORK" && echo "removed WORK"; else echo "WORK is unset or has no .iv-lab marker; not removing anything" >&2; fi
   if [ -n "${CLEAN:-}" ] && [ -f "$CLEAN/.iv-lab" ]; then rm -rf "$CLEAN" && echo "removed CLEAN"; else echo "CLEAN is unset or has no .iv-lab marker; not removing anything" >&2; fi
   ```

   Expected output (illustrative):

   ```text
   namespace "iv-lab" deleted
   ```

   If you see something else: `NotFound` means the namespace is already gone. In a new shell `WORK` and `CLEAN` are empty, so the guards print a message and remove nothing; delete the two directories by hand. Record the actual tool versions you used (`kubectl version --client`) in your log, because the outputs on this page are only illustrative.

## Common mistakes

- Planting the fault yourself, or reading the script, so the answer is known and the narration is rehearsed, not tested.
- Naming the fix before the hypothesis. The rubric rewards ranked hypotheses with predictions that could be wrong, and a fix with no reasoning scores poorly even when it works.
- Asking for a hint in the first two minutes instead of asking for a specific piece of data.
- Building beyond the take-home brief, ignoring a stated cap, or submitting a README never run on a clean clone.
- Committing a real credential into a take-home or practice repository, or leaving an image unpinned.
- Publishing a real employer's brief or solution to a public repository without checking their terms.
- Telling a story that names an employer, a customer or a colleague's mistake, or that is all "we".
- Scoring yourself all 4s with no second scorer, then wondering why the real round felt different.
- Running `kubectl` without `--context kind-lab`, which can hit the wrong cluster. Pin it every time.
- Treating the illustrative outputs on this page as real. Record what your own tools print.

## Check your understanding

1. Why does a self-chosen fault make a poor practice round, and what does a sealed random one fix?
2. What do you ask in the first minute of a live round, and why?
3. Pods show `Running` and `0/1`. What does that mean, and what is the cheapest next read-only check?
4. A take-home has no stated time cap. What do you do, and what goes into the README about time?
5. What does the last phase of a design answer contain that most candidates omit?
6. A friend gives you 4s on every criterion for three sessions. What do you change?

> [!question]- Answers
>
> 1. You already know the answer, so you rehearse a performance and nothing is tested. A script that picks the fault at random and seals the answer, which you open only after the timer, makes the narration a real attempt.
> 2. Whether you may change things or only read, and whether you can see the configuration. It sets the shape of your answer: a proposed change with its reason and undo, or a verified one.
> 3. The container is running and the readiness probe is failing. `kubectl describe pod` and its events show why, for example an HTTP status from the probe.
> 4. Ask the employer, preferably in the first email. If nobody answers, choose a cap, write it down, keep to it and say in the README what you chose and how long you actually spent.
> 5. What you would not build and why, with the number or condition that would make you add it. It shows judgement about cost and operational load.
> 6. Get a different scorer, ask for the weakest moment and not general feedback, and add a column for who scored. Uniform top scores from one easy marker are not evidence.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/reading-and-writing-an-rfc-for-a-risky-change|Career 23: Reading and writing an RFC for a risky change]]. Next optional lesson: [[learn/evaluating-and-negotiating-a-devops-job-offer|Career 25: Reading an offer and a team before you accept]].

To see the other side of the table, read [[management/hiring-devops-engineers|Hiring DevOps engineers]]. For the five-minute walkthrough of your own work, see [[learn/portfolio-and-homelab-evidence-habit|Career 12]]; for demos, [[learn/giving-a-tech-talk-or-demo|Career 05]]. Back to [[learn/index|the learning path]].

## Sources

- Kubernetes documentation, Monitoring, Logging, and Debugging tasks (https://kubernetes.io/docs/tasks/debug/): debugging Pods and Services, and reading events.
- Kubernetes documentation, kubectl reference (https://kubernetes.io/docs/reference/kubectl/): `get`, `describe`, `logs`, `run` and `patch`.
- Interview practice, STAR answers and the rest of this lesson's routine are practitioner knowledge, not a published standard.

The sources were not re-checked on 2026-12-03.

## Related

- [[learn/becoming-a-middle-devops-engineer]]
- [[learn/troubleshooting-method]]
- [[learn/case-file-debugging-a-production-style-failure]]
- [[learn/designing-for-failure-a-system-design-drill]]
- [[learn/study-system-retrieval-and-deliberate-practice]]
- [[learn/certification-study-plans-with-lab-drills]]
- [[management/hiring-devops-engineers]]
