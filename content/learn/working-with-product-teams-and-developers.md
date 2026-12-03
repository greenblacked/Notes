---
title: "Career 08: Working with product teams: requests, intake and saying no"
description: Take a request from a developer or product owner, find the real need, write a usable ticket, agree done, say no with a reason and an alternative, and follow up.
type: guide
tags:
  - learning
  - career
  - delivery
  - team-process
  - kubernetes
created: 2026-12-02
modified: 2026-12-03
draft: false
---

> [!info] Level: junior-middle | Time: about 2.5 h | You need: [[learn/breaking-down-and-estimating-infrastructure-work|Career 07: Breaking down and estimating infrastructure work]] and [[learn/rbac-roles-bindings-and-least-privilege|Kubernetes 07: RBAC: Roles, bindings, ServiceAccounts, least privilege and a first audit]] | Lab: Lab A (a Linux shell) and Lab B (the kind cluster `lab`, context `kind-lab`) from [[learn/lab-setup|Start 01: Set up your lab]]

Platform and DevOps engineers rarely get a clean task. They get "can you give me cluster-admin, the deploy is broken", a message in a chat channel, a question in the corridor, or an action item from last week's incident review. Each of these is a request, and what you do in the first ten minutes decides whether the work lands well or comes back a week later as "that is not what I meant".

This lesson is about the human side of delivery: finding the need behind a request, turning it into a ticket someone else can pick up, agreeing what done means, and saying no in a way that keeps the relationship and the cluster safe. The one technical exercise is a worked "no, but" case: a developer asks for cluster-admin, and you give them a narrow, read-mostly Role instead, and prove it with `kubectl auth can-i`.

## What you will learn

- How platform work arrives, and why a team needs one intake path.
- How to find the need behind a request with a few questions.
- What a usable ticket contains, and how to check it mechanically.
- How to agree the definition of done with the requester.
- How to say no with a reason and an alternative, and who decides priority.
- How to follow up and close the loop.

## How work arrives, and why intake exists

Requests reach a platform team through several doors: a ticket, a chat message, a hallway ask, a manager's "can you just...", and follow-ups from incidents. Chat and hallway asks are fast and friendly, but they leave no record, no owner and no priority. Two people can ask for conflicting things on the same day, and nobody can see the queue.

Intake is the agreed way a request becomes work: one place to ask, a minimum of information, a visible queue, and a known person who triages it. It is not bureaucracy for its own sake. It makes the team's capacity visible, so that "no" and "not yet" are decisions about a list rather than about a person. The team-level view, including how a platform team treats its users as customers, is in [[management/platform-team-operating-model]].

A habit that works with any door: when a request arrives somewhere informal, thank the person and say "I will write that up as a ticket so it does not get lost; can you confirm it looks right?". The ticket is the record, and the chat is only the conversation.

## Find the need behind the request

People ask for solutions, not needs. "Give me cluster-admin" is a solution. The need might be "I cannot see why my pod restarts" or "I need to run a one-off migration before Friday". If you build the requested solution without asking, you may grant far more than is needed, or something that does not solve the problem at all.

A developer pings you (an imagined message, but you will recognise it) late on a Friday: "I need cluster-admin, my service keeps restarting." If you say yes, you have handed over the keys to every namespace to fix a problem you do not understand yet. Two short questions change the picture. What are you trying to see? "Why it restarts, and I cannot read the logs or the events." Who is affected? "Only my team, in our dev namespace." The need turns out to be read access to one namespace, which you can give in minutes, and the developer is happier than they would have been waiting on a broad grant that security would probably have bounced on Monday.

So ask a few short questions, in a friendly tone. What problem are you trying to solve? You want the symptom or the goal, not the tool. By when, and why that date? A real deadline, such as a launch or a contract, is different from a habit. Who is affected: one developer, one team, customers? And what have you tried? That shows what they already know and saves repeating it.

The "five whys" technique helps lightly: ask "why do you need that?" until you reach something you can act on. Do not turn it into an interrogation, and do not insist on exactly five; two or three usually reach the need. Mike Cohn's _User Stories Applied_ (see Sources) is a book-length treatment of finding the need behind a request and writing it down from the user's point of view.

## A usable ticket

A ticket is usable when someone who was not in the conversation can pick it up and do the work, or decline it with a reason. A short template covers most requests:

```markdown
## Context

Who is asking, which service or team, and what led to the request.

## The need

The problem or goal, in one or two sentences, not the proposed solution.

## Acceptance criteria

- A checkable statement of what done looks like.
- Another one, if needed.

## Out of scope

What this ticket deliberately does not cover.

## Risk

What could go wrong, or what this touches (access, production, cost).

## Owner

Who does the work, and who the requester is.

## Due date and reason

A date, and why that date matters. "None" is a valid answer.
```

Two parts do most of the work. Acceptance criteria let the requester and the engineer agree on done before the work starts. Out of scope is how you say no to extras politely and in writing. If the requester cannot fill in the need, the request is not ready, and asking for it is part of the job.

## Agree the definition of done

Before you start, read the acceptance criteria back to the requester in plain words: "I will have given your team read access to the pods, logs and events in `payments-dev`, and you will have checked you can see the logs. Is that right?". Wait for a yes. Then done is a shared fact, not your opinion.

Done should be something a person can check. "The developer can read the logs of their pods in their namespace" is checkable; "improve debugging access" is not. If the requester later asks for more, that is a new request with its own ticket, not a quiet extension of the old one. It is the same discipline as the done criteria in [[learn/breaking-down-and-estimating-infrastructure-work|Career 07: Breaking down and estimating infrastructure work]].

## Saying no, with a reason and an alternative

Sometimes the answer to a request, as asked, is no. The good reasons are usually one of three kinds. Security: the request grants more access or exposure than the need requires, and least privilege applies even to colleagues you trust, because access outlives the task. Capacity: the team cannot do it in the requested time without dropping something else. Priority: something more important is in the queue.

A good no has four parts: the reason in one sentence, an alternative that meets the need, how to ask for more if the alternative is not enough, and by when you will do the alternative. "No, because policy" is a wall. "Not cluster-admin, because it can read every secret in the cluster; here is read access to your namespace today, and tell me what is still missing" is a path.

On priority, be clear about who decides. The engineer who receives a request does not decide its importance against other teams' work; the person who owns priorities does, usually the team lead or product owner of the platform team. If a requester disagrees, the polite route is to escalate the trade-off, not the person: "These two requests collide, and both are important. Can you and the other team lead agree the order, or tell me which one wins?". Do it in the open, with the facts, and with both requesters aware. For how trade-offs are weighed, see [[management/planning-and-prioritization]]; for the wording and the audience, see [[management/stakeholder-communication]].

## Follow up and close the loop

Work is not finished when the change is made; it is finished when the requester knows. Tell them what was done, in the terms of their acceptance criteria, ask them to check it, and wait for a yes. Record anything that surprised you, such as a missing doc or a repeated request, where the team will see it. Then close the ticket with a one-line summary and a link to what changed.

If you said "by Thursday" and it will slip, say so before Thursday. A request that goes silent teaches people to chase you, and chasing is the real cost of poor intake.

## Hands-on exercises

Files go under `~/career-lab/intake`. Exercises 3 and 5 use the kind cluster `lab`; everything else is Lab A. The cluster commands always name the context, so a command can never reach another cluster.

1. **Write a vague request and rewrite it as a ticket.**

   ```bash
   mkdir -p ~/career-lab/intake
   cat > ~/career-lab/intake/request.txt <<'EOF'
   hey, can you give me cluster-admin on the dev cluster? my app keeps restarting and I need to look around. need it asap
   EOF
   cat > ~/career-lab/intake/ticket.md <<'EOF'
   ## Context
   A developer on the example payments team reports that their service restarts in the dev namespace and asked for cluster-admin to investigate.

   ## The need
   See the pods, their logs and the events for their own service, to find why it restarts.

   ## Acceptance criteria
   - The developer can list and read pods, pod logs and events in their own namespace.
   - The developer cannot change or delete anything, and cannot read Secrets.
   - The developer confirms they can see the restart reason.

   ## Out of scope
   Cluster-wide access, access to other namespaces, and fixing the restarts themselves.

   ## Risk
   Cluster-admin could read every Secret and change any workload. A namespaced read-only Role has a much smaller blast radius.

   ## Owner
   Platform engineer on intake duty; requester: the developer.

   ## Due date and reason
   End of the day: the service is restarting in the dev environment and blocks their testing.
   EOF
   wc -l ~/career-lab/intake/ticket.md
   ```

   Expected: `22 /home/user/career-lab/intake/ticket.md`, with your own home directory in the path.
   If you see something else: a different count means a line was lost or added; the content matters more than the exact number, so check that all seven headings are present in the next exercise.

2. **Check the ticket has the required headings.**

   ```bash
   for h in Context "The need" "Acceptance criteria" "Out of scope" Risk Owner "Due date and reason"; do
     grep -q "^## $h\$" ~/career-lab/intake/ticket.md && echo "ok   $h" || echo "MISSING $h"
   done
   ```

   Expected:

   ```text
   ok   Context
   ok   The need
   ok   Acceptance criteria
   ok   Out of scope
   ok   Risk
   ok   Owner
   ok   Due date and reason
   ```

   If you see something else: a `MISSING` line means that heading is absent or spelled differently, including a trailing space. Fix the heading in `ticket.md` and run the loop again.

3. **The "no, but" case on the lab cluster.** The developer asked for cluster-admin. The alternative is a read-mostly Role in one namespace. First the context guard, then the objects.

   ```bash
   [ "$(kubectl config current-context)" = kind-lab ] || echo "WARNING: current context is not kind-lab; every command below still pins --context kind-lab" >&2
   kubectl --context kind-lab create namespace intake-demo
   kubectl --context kind-lab -n intake-demo create serviceaccount dev-debug
   kubectl --context kind-lab -n intake-demo create role dev-debug-read \
     --verb=get,list,watch --resource=pods,pods/log,events
   kubectl --context kind-lab -n intake-demo create rolebinding dev-debug-read \
     --role=dev-debug-read --serviceaccount=intake-demo:dev-debug
   ```

   Expected: `namespace/intake-demo created`, `serviceaccount/dev-debug created`, `role.rbac.authorization.k8s.io/dev-debug-read created` and `rolebinding.rbac.authorization.k8s.io/dev-debug-read created`.
   If you see something else: a `WARNING` line means the current context is not `kind-lab`; the commands below pin `--context kind-lab` and still work, but check with `kubectl config get-contexts` that `kind-lab` exists. `AlreadyExists` means a previous run left objects behind; run exercise 5 and start again. A connection error means the kind cluster is not running; see the lab setup lesson.

   Port-forwarding is a common debugging need. In current Kubernetes versions `kubectl port-forward` needs `create` on `pods/portforward`, but this has changed between versions, so check the RBAC page in Sources for your version before you grant it. This exercise leaves it out to stay read-only, and you would add it in a second Role only if the requester needs it and the reason is written in the ticket.

   Now prove what the ServiceAccount can and cannot do:

   ```bash
   SA=system:serviceaccount:intake-demo:dev-debug
   kubectl --context kind-lab auth can-i get pods -n intake-demo --as=$SA
   kubectl --context kind-lab auth can-i get pods --subresource=log -n intake-demo --as=$SA
   kubectl --context kind-lab auth can-i delete pods -n intake-demo --as=$SA
   kubectl --context kind-lab auth can-i get secrets -n intake-demo --as=$SA
   kubectl --context kind-lab auth can-i get pods -n kube-system --as=$SA
   ```

   Expected, in order: `yes`, `yes`, `no`, `no`, `no`.
   If you see something else: a `yes` where `no` is expected means a broader binding exists, so list the bindings with `kubectl --context kind-lab get rolebindings,clusterrolebindings -A | grep dev-debug` and remove the extra grant before you trust the result. A `no` on `get pods` means the Role or RoleBinding name or namespace is wrong; read them back with `kubectl --context kind-lab -n intake-demo get role,rolebinding -o wide`. The `--as` check needs your own user to be allowed to impersonate; on a fresh kind cluster, the admin credentials are.

4. **Write the reply to the developer.**

   ```bash
   cat > ~/career-lab/intake/reply.md <<'EOF'
   Hi, thanks for flagging the restarts, I want to help you get to the cause quickly.

   I cannot give cluster-admin: it can read every Secret in the cluster and change any workload, so we do not hand it out for debugging. What I can do today is give you read access to pods, pod logs and events in your own namespace, which is what you need to see why the service restarts.

   Access is ready for you by 15:00 today. If that is not enough, for example you need to port-forward or exec into a pod, tell me exactly what you are trying to do and I will look at a narrow extra permission, with a ticket so we both have a record.

   When you have checked you can see the restart reason, please tell me and I will close the ticket.
   EOF
   grep -c -i -E 'cannot|reason|today|ticket' ~/career-lab/intake/reply.md
   ```

   Expected: `3`, because three lines contain those words (`grep -c` counts lines, not matches); the count only shows the file was written. The real check is to read it aloud: it has a reason, an alternative, a way to ask for more and a time.
   If you see something else: `0` or a missing-file error means the heredoc did not run in the folder you expected. Check that `~/career-lab/intake` exists.

5. **Clean up the lab namespace.** Deleting the namespace removes the ServiceAccount, Role and RoleBinding with it.

   ```bash
   kubectl --context kind-lab delete namespace intake-demo
   kubectl --context kind-lab get namespace intake-demo
   ```

   Expected: `namespace "intake-demo" deleted`, then `Error from server (NotFound): namespaces "intake-demo" not found`.
   If you see something else: if deletion hangs, wait a moment and run the `get` again, since namespaces are removed asynchronously; a `Terminating` status that does not clear means something in the namespace has a finalizer, which is not expected for these objects. Never switch to another context to clean up.

## Common mistakes

Building the requested solution without asking for the need means you grant too much or solve the wrong problem. Ask what the problem is, by when, who is affected and what they tried.

Taking requests only in chat leaves no record, no owner and no visible queue. Write a ticket and confirm it with the requester.

A ticket with no acceptance criteria makes done an opinion, and you and the requester disagree at the end. Agree checkable criteria before starting.

A flat no sends someone with a real need around you. Give the reason, an alternative, how to ask for more and a date.

Deciding priority alone lets one engineer's guess override another team's deadline. Escalate the trade-off to whoever owns priorities, in the open.

Silent slips make people chase you and stop trusting your dates. Say before the date that it will move, and why.

Closing without the requester's confirmation leaves the need possibly unmet. Ask them to check against the criteria, then close.

## Check your understanding

1. Why does a team need an intake path, even a simple one?
2. Which four questions help you find the need behind a request?
3. What are the parts of a usable ticket, and which two prevent most disagreements?
4. What are the four parts of a good no?
5. A developer asks for cluster-admin to debug. What do you offer instead, and how do you prove it is narrow?
6. Who decides priority between two teams' requests, and how do you raise a collision?

> [!question]- Answers
>
> 1. It gives requests one record, an owner and a visible queue, so "no" and "not yet" are decisions about a list, not about a person.
> 2. What problem are you solving, by when and why that date, who is affected, and what have you tried.
> 3. Context, the need, acceptance criteria, out of scope, risk, owner, and due date with reason. Acceptance criteria and out of scope prevent most disagreements.
> 4. The reason, an alternative that meets the need, how to ask for more, and by when.
> 5. A namespaced Role with read access to pods, logs and events, bound to a ServiceAccount or user; prove it with `kubectl auth can-i` showing yes for reading pods and no for deleting pods, reading Secrets and reading pods in another namespace.
> 6. Whoever owns priorities, usually the team lead or product owner. Raise the collision with the facts to that person, with both requesters aware, and ask for an order.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/breaking-down-and-estimating-infrastructure-work|Career 07: Breaking down and estimating infrastructure work]]. Next optional lesson: [[learn/writing-a-safe-change-plan|Career 09: Writing a safe change plan for a production change]].

Senior reading: [[management/platform-team-operating-model]] for intake and how a platform team serves its users, [[management/platform-product-discovery]] for finding needs before building, [[management/stakeholder-communication]] for wording hard messages, and [[management/tech-lead-influence-without-authority]] for steering priorities without owning them. Back to [[learn/index|the learning path]].

## Sources

- Kubernetes documentation, Using RBAC Authorization (https://kubernetes.io/docs/reference/access-authn-authz/rbac/): Roles, RoleBindings, subresources such as `pods/log` and `pods/portforward`, and ServiceAccount subjects. Not checked against a specific version.
- Kubernetes documentation, `kubectl auth can-i` (https://kubernetes.io/docs/reference/kubectl/generated/kubectl_auth/kubectl_auth_can-i/): checking a permission, with `--as` and `-n`. Not checked against a specific version.
- Mike Cohn, _User Stories Applied: For Agile Software Development_ (Addison-Wesley, 2004): writing requirements from the user's need.

Not verified: no command in this lesson was run for this page; the outputs are illustrative, the `kubectl` behaviour was not checked against a specific Kubernetes version, and the links were not re-checked on 2026-12-02.
