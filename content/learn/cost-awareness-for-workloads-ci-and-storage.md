---
title: "Career 17: Cost awareness for Kubernetes workloads, CI and storage"
description: See how requests, idle namespaces, CI minutes, registry growth and egress turn into cost, and practise finding waste in a local kind cluster.
type: guide
tags:
  - learning
  - cost
  - kubernetes
  - ci-cd
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: junior-middle | Time: about 2.5 h | You need: [[learn/kubernetes-probes-resources-and-debugging|Kubernetes 05: Probes, resources and a pod debugging playbook]] and [[learn/gcp-foundations|GCP 01: Projects, regions, the gcloud CLI, Cloud Storage and billing]] | Lab: Lab B (context `kind-lab`) and Lab A with Docker; no cloud resources

A platform team of four (made up here) looks at its cloud bill once a quarter, because someone in finance sends it round. This quarter the cluster has grown from three nodes to nine, while the traffic graph on the wall has stayed flat. Nobody added a big service. Nobody did anything wrong in a way that shows up in a review. A dozen small decisions, each reasonable on the day, added up: a Deployment copied from another team with its requests intact, a staging namespace nobody switched off after a launch, a pipeline that now runs for forty minutes instead of twelve and retries twice on a flaky test. It is the shape of most cost problems you will meet. They are rarely one dramatic mistake. They are drift, and drift is found by people who look.

You do not need to be a finance person to look. You need to know which of the things you control turn into money, and how to find the idle and the oversized ones. That is what this lesson is for. The exercises run in your local kind cluster and on your own Docker host, so nothing here costs money.

> [!note] Nothing in this lesson costs money
> Every exercise runs on your laptop: a kind cluster and local Docker. There are no `gcloud` create commands and no paid steps. The billing and cost-trap catalogue for real Google Cloud projects is in [[learn/gcp-foundations#Billing|GCP 01: Billing]], and the habit of owning a service's cost is in [[learn/becoming-a-middle-devops-engineer#Cost and capacity|Career 01: Cost and capacity]]. This lesson does not repeat either; it adds the Kubernetes, CI and storage side.

## What you will learn

- Why requests, not usage, usually decide how many nodes you pay for.
- How to find over-requested Pods and idle namespaces with plain `kubectl`.
- Where CI cost comes from: minutes, long pipelines, retries and cache misses.
- Why registry and artifact storage only grows unless someone owns retention.
- Why egress is the quiet cost, and what to ask before you move data around.
- A small habit: a label for ownership, and one question, "who pays and who turns it off?"

## Requests, not usage, drive the bill

A node is a machine you rent, and a Pod has to fit on one. The scheduler does not look at what a Pod is using. It looks at what the Pod asked for. If a container requests two CPUs and one gigabyte of memory, the scheduler reserves exactly that on a node, whether the process inside idles at three per cent or runs flat out. Once the reservations on every node have used up what the node can allocate, the next Pod goes Pending, and on a cluster with an autoscaler that means another node appears.

That is the whole mechanism, and it surprises people the first time. Usage is what the application does. The request is what you told the cluster to set aside. On most managed clusters the number of nodes follows the second figure, so over-requesting turns directly into machines you pay for. If you run a managed mode where billing follows Pod requests rather than nodes, the effect is the same in a different place. Billing models differ by provider and by cluster mode, and they change, so check your provider's pricing documentation for the one you use. This lesson never quotes a price, and you should be wary of any note that does.

None of this means "set requests low". Requests that are too small give you noisy neighbours, throttling and evictions, which is why [[learn/kubernetes-probes-resources-and-debugging|Kubernetes 05]] spends time on QoS classes. The aim is requests that match what the workload needs at its normal busy time, with a margin you chose on purpose. [[patterns/kubernetes-resource-requests-and-limits]] covers how to pick them from data, and [[patterns/kubernetes-namespace-quotas-and-limitranges]] covers the guardrails that stop one team reserving the whole cluster.

What usually goes wrong is inheritance. Somebody sizes a service for a launch day, the numbers get copied into the next chart, and a year later three services reserve capacity for a peak that none of them has seen. Nobody is careless; the requests were right once, and no one had a reason to revisit them. The fix is a schedule: look at requests against real usage every so often, per service, and treat a large gap as a ticket, not an emergency.

### Idle things nobody switched off

The second source of waste is the opposite of the first. Over-requested Pods are running but oversized. Idle namespaces are the ones that run nothing useful at all, or nothing that anyone remembers: a review environment for a merged branch, a demo for a customer who signed last spring, a test namespace holding two Pods and a volume.

Idle is harder to spot than oversized, because nothing is broken and nobody is paged. It is found by comparing what exists with what anyone still uses, and the first question is always who owns it. If a namespace has no owner label, you have no one to ask, and that on its own is worth fixing. You will do both searches in the exercises.

## CI cost: minutes, retries and cache misses

CI looks free because it is somebody else's line on the bill. It is not. On hosted runners you pay for runner minutes, in a way that depends on the plan. On runners you host, you pay for the virtual machines or nodes they run on, and an idle runner pool costs the same as a busy one unless it scales to zero. Either way, time is money, and four habits make the pipeline longer than it needs to be.

Long pipelines come first. A pipeline that runs every job serially, with a full build before a lint that could have failed in ten seconds, spends minutes on work whose result was already knowable. Put cheap checks first and let expensive ones wait for them. [[learn/first-pipeline-gitlab-ci-and-jenkins|Delivery 02]] shows how stages and `needs` shape the order.

Retries are the second habit, and the one people forget. A job set to retry twice on any failure will, on a genuinely broken commit, run three times before anyone sees red. A flaky test hidden by an automatic retry costs minutes on every run and teaches the team to ignore failures. Retry only on infrastructure failures you can name, and fix the flake.

Cache misses are third. If every run downloads the same dependencies and rebuilds the same image layers, you are paying again for work you already did. [[learn/image-build-speed-cache-mounts-and-measurement|Containers 05]] shows how to measure a build and order the Dockerfile so the cache helps. Measure first: a cache that is configured but never hit is a common find.

The fourth is runs nobody needs. Pipelines for every push to every branch, even for a documentation change, add up. Path-based rules and cancelling superseded runs are normally safe and cheap wins. For running your own runners on Kubernetes, with scale-down and Spot capacity, see [[patterns/gitlab-runners-on-gke]] and [[patterns/gke-spot-vms-for-workloads]].

## Storage that only grows

Registries, artifact repositories and build caches share one property: writing is easy and deleting is somebody's job. Every merge pushes another image. Every pipeline uploads another archive. If nobody has decided how long to keep what, the answer is forever, and the storage line on the bill rises slowly enough that nobody objects.

The fix is retention, decided per repository. Development builds can be short-lived. Released versions are the ones you must be able to reproduce, and a time-based rule should never delete them. The mechanics, and why a cleanup must never touch what a cluster is running, are in [[learn/artifactory-repositories-access-and-retention|Delivery 08: Artifactory basics]]; the defaults for what to keep are in [[standards/artifact-retention-policy]]. The same applies at a smaller scale on your own machine, where Docker quietly keeps every image and build cache layer you have pulled, which you will see in an exercise.

Be careful with cleanup, because it is the one cost action that can break something. A policy that deletes "everything older than N days" will one day delete the base image of the service you need to roll back. Preview first, protect what is deployed, and prefer the platform's own cleanup feature over a handwritten loop.

## Egress, the quiet cost

Compute and storage are visible: you can point at the node or the bucket. Data movement is not. Cloud providers commonly charge for data leaving a region or leaving the cloud, and sometimes for traffic between zones, while data coming in is often free. The rules and rates differ by provider, by route and by service, and they change, so read your provider's pricing documentation before you design around any of it.

You do not need the numbers to use the idea. When a design copies data across regions, pulls large images from a registry far from the cluster, or ships logs to a service outside the cloud, ask where the bytes travel. Keeping a chatty service and its database in the same zone, or a registry mirror near the cluster, can matter more than any node tuning. The mistake is discovering it from the bill. This lesson has no exercise for it, because you cannot see egress on a laptop; the habit is to ask the question early.

## A cost-aware habit

The habit has two parts and both are cheap. First, put an ownership label on what you create: at least who owns it, and ideally the team and environment, the same way [[learn/becoming-a-middle-devops-engineer#Cost and capacity|Career 01]] suggests so a cost report can group by it. The architecture view of allocation and guardrails is in [[architecture/finops-cost-allocation-and-guardrails]].

Second, ask two questions whenever you create something that runs without you: who pays for this, and who turns it off? If you can answer neither, you have built a small piece of waste, however good the idea was. Often the answer is "it turns itself off": a TTL on a review environment, a scheduled scale-down, a retention rule. Prefer that to a reminder in somebody's calendar.

## Hands-on exercises

Run these in Lab B (the kind cluster `lab`, context `kind-lab`) and, for exercise 6, in Lab A with Docker. They are non-interactive and zsh-compatible. Every `kubectl` command pins `--context kind-lab`, so a different current context cannot be touched by accident. The outputs are illustrative: your node sizes, names and numbers will differ.

> [!warning] Exercises are not verified
> The commands and outputs were written from the Kubernetes and Docker documentation and were not run for this page (no `verified` date). Image tags are examples; pin the one you use. Read the "If you see something else" lines first.

1. **Guard and create the namespace.** Put the working directory in a variable first, then check the context and create a labelled namespace.

   ```bash
   WORK="$(mktemp -d)"
   [ "$(kubectl config current-context)" = kind-lab ] || echo "WARNING: current context is not kind-lab; every command below still pins --context kind-lab" >&2
   kubectl --context kind-lab create namespace cost-lab
   kubectl --context kind-lab label namespace cost-lab owner=homelab
   ```

   Expected output (illustrative):

   ```text
   namespace/cost-lab created
   namespace/cost-lab labeled
   ```

   If you see something else: if the guard prints a `WARNING`, nothing is harmed because every command pins the context, but run `kubectl config get-contexts` and check `kind-lab` is listed. `AlreadyExists` means an earlier run left the namespace behind; continue, then run the cleanup at the end. A connection error means the cluster is not running; start it from the lab setup lesson.

2. **Apply a deliberately oversized Deployment.** Two replicas, each asking for a full CPU and a gigabyte of memory, to run a web server that needs a fraction of that.

   ```bash
   kubectl --context kind-lab apply -f - <<'EOF'
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: cost-hog
     namespace: cost-lab
     labels:
       owner: homelab
   spec:
     replicas: 2
     selector:
       matchLabels:
         app: cost-hog
     template:
       metadata:
         labels:
           app: cost-hog
           owner: homelab
       spec:
         containers:
           - name: web
             image: nginxinc/nginx-unprivileged:1.27-alpine # example tag; pin the one you use
             ports:
               - containerPort: 8080
             resources:
               requests:
                 cpu: "1"
                 memory: 1Gi
               limits:
                 memory: 1Gi
             securityContext:
               allowPrivilegeEscalation: false
               runAsNonRoot: true
               capabilities:
                 drop: ["ALL"]
               seccompProfile:
                 type: RuntimeDefault
   EOF
   kubectl --context kind-lab -n cost-lab rollout status deployment/cost-hog --timeout=90s
   kubectl --context kind-lab describe node | grep -A8 "Allocated resources"
   ```

   Expected output (illustrative; one block per node):

   ```text
   deployment.apps/cost-hog created
   deployment "cost-hog" successfully rolled out
   Allocated resources:
     (Total limits may be over 100 percent, i.e., overcommitted.)
     Resource           Requests      Limits
     --------           --------      ------
     cpu                1950m (24%)   100m (1%)
     memory             2118Mi (13%)  2220Mi (14%)
   ```

   Look at the Requests column and compare it with what two idle nginx Pods really use. The scheduler has reserved that much whether it is used or not.

   If you see something else: if a Pod stays `Pending` and the rollout times out, your kind node is smaller than the requests, and that is the lesson arriving early. Run `kubectl --context kind-lab -n cost-lab describe pod -l app=cost-hog` and read the `FailedScheduling` event (`Insufficient cpu` or `Insufficient memory`). Carry on to exercise 4, where you shrink the requests. If `Allocated resources` is missing, your `describe node` output uses different wording; search it for `Requests`.

3. **List requests across the cluster and find the outlier.**

   ```bash
   kubectl --context kind-lab get pods -A -o custom-columns='NAMESPACE:.metadata.namespace,POD:.metadata.name,CPU_REQ:.spec.containers[*].resources.requests.cpu,MEM_REQ:.spec.containers[*].resources.requests.memory'
   ```

   Expected output (illustrative, trimmed):

   ```text
   NAMESPACE            POD                         CPU_REQ   MEM_REQ
   cost-lab             cost-hog-6d9f7c8b5d-4xk2p   1         1Gi
   cost-lab             cost-hog-6d9f7c8b5d-m7q8w   1         1Gi
   kube-system          coredns-5d78c9869d-abcde    100m      70Mi
   kube-system          etcd-lab-control-plane      100m      100Mi
   kube-system          kube-apiserver-lab-cont...  250m      <none>
   ```

   The two `cost-hog` Pods stand out by an order of magnitude. `<none>` means the Pod declares no request at all, which is its own kind of problem: the scheduler treats it as asking for nothing.

   If you see something else: a column that prints `<none>` for every Pod usually means a typo in the field path; copy the command exactly. A Pod with several containers prints one comma-separated value per container.

4. **Compare with real usage, then right-size.** First look at usage, if the cluster can show it.

   ```bash
   kubectl --context kind-lab top pods -n cost-lab
   ```

   A fresh kind cluster has no metrics-server, so the expected answer is:

   ```text
   error: Metrics API not available
   ```

   That is normal, and [[learn/kubernetes-probes-resources-and-debugging|Kubernetes 05]] says the same. This lesson does not install metrics-server. If you want to try it on your own cluster later, follow the metrics-server project's current instructions and check what a kind cluster needs for it. Without usage numbers, reason from what you know: a static nginx page serving no traffic needs a tiny fraction of a CPU and a few tens of megabytes. On a real service you would look at usage over a representative period, including the busiest hour, before choosing numbers.

   Now lower the requests and watch the rollout replace the Pods.

   ```bash
   kubectl --context kind-lab -n cost-lab set resources deployment/cost-hog --requests=cpu=50m,memory=64Mi --limits=memory=128Mi
   kubectl --context kind-lab -n cost-lab rollout status deployment/cost-hog --timeout=90s
   kubectl --context kind-lab get pods -A -o custom-columns='NAMESPACE:.metadata.namespace,POD:.metadata.name,CPU_REQ:.spec.containers[*].resources.requests.cpu,MEM_REQ:.spec.containers[*].resources.requests.memory' | grep cost-lab
   ```

   Expected output (illustrative):

   ```text
   deployment.apps/cost-hog resource requirements updated
   deployment "cost-hog" successfully rolled out
   cost-lab   cost-hog-7c5b9d8f6-2hn4v   50m   64Mi
   cost-lab   cost-hog-7c5b9d8f6-9tz6r   50m   64Mi
   ```

   If you see something else: `error: Metrics API not available` is expected, not a failure. If the rollout does not finish, run `kubectl --context kind-lab -n cost-lab describe pod -l app=cost-hog`; a memory limit set too low would show as `OOMKilled`. On a real service, shrink in steps and watch it, because the numbers here come from a guess, not a measurement.

5. **Find idle namespace candidates.** This compares every namespace with the namespaces that have at least one Running Pod. It needs `jq`; check `jq --version` first, and install it as the lab setup lesson describes if it is missing. First create a namespace that nobody owns and nothing runs in.

   ```bash
   kubectl --context kind-lab create namespace cost-lab-idle
   kubectl --context kind-lab get namespaces -o json | jq -r '.items[].metadata.name' | sort > "$WORK/ns-all.txt"
   kubectl --context kind-lab get pods -A -o json | jq -r '.items[] | select(.status.phase == "Running") | .metadata.namespace' | sort -u > "$WORK/ns-running.txt"
   comm -23 "$WORK/ns-all.txt" "$WORK/ns-running.txt"
   kubectl --context kind-lab get namespaces -L owner
   ```

   Expected output (illustrative):

   ```text
   namespace/cost-lab-idle created
   cost-lab-idle
   default
   kube-node-lease
   kube-public
   NAME              STATUS   AGE     OWNER
   cost-lab          Active   6m      homelab
   cost-lab-idle     Active   4s
   default           Active   3d
   kube-node-lease   Active   3d
   kube-public       Active   3d
   kube-system       Active   3d
   ```

   The names `default`, `kube-node-lease` and `kube-public` appear because they hold no Pods; they are not waste, and you leave them alone. `cost-lab-idle` is a real candidate, and the second command shows why ownership matters: its `OWNER` column is empty, so there is nobody to ask. On a real cluster a listing like this is the start of a conversation with the owner, not a licence to delete. A namespace with no running Pods can still hold volumes, Secrets or a CronJob that runs once a month.

   If you see something else: if `jq` is not found, install it and repeat. If `cost-lab-idle` is not listed, a Pod is Running in it. Empty files in `$WORK` mean the `kubectl` calls failed, so read their error output.

6. **Look at local image storage, read-only.** This is the same growth problem as a registry, on your own machine.

   ```bash
   docker system df
   docker image ls --format 'table {{.Repository}}\t{{.Tag}}\t{{.Size}}'
   docker image ls --filter dangling=true
   ```

   Expected output (illustrative):

   ```text
   TYPE            TOTAL   ACTIVE   SIZE      RECLAIMABLE
   Images          14      3        4.2GB     2.9GB (69%)
   Containers      3       3        12.3kB    0B (0%)
   Local Volumes   2       1        310MB     120MB (38%)
   Build Cache     41      0        1.8GB     1.8GB

   REPOSITORY                      TAG           SIZE
   nginxinc/nginx-unprivileged     1.27-alpine   75MB
   kindest/node                    v1.xx.x       980MB
   ```

   The first command shows where the space is; the RECLAIMABLE column is Docker's estimate of what could be freed.

   If you see something else: `Cannot connect to the Docker daemon` means Docker is not running. Your numbers will differ, and the `kindest/node` image backs your cluster, so it is in use.

   > [!warning] Cleaning up Docker changes things
   > Nothing above deletes anything. If you decide to reclaim space, start narrow. Read the dangling list from the last command, then remove only dangling images with `docker image prune --force`; `--force` skips the confirmation prompt, which is why you read the list first. Do not reach for `docker system prune` or `docker builder prune` without reading what they remove: pruning the build cache makes your next builds slower, and pruning volumes can destroy data you wanted. Images are re-downloadable; volumes and local data may not be.

7. **Clean up.**

   ```bash
   kubectl --context kind-lab delete namespace cost-lab cost-lab-idle
   if [ -n "${WORK:-}" ] && [ -d "$WORK" ]; then rm -rf "$WORK"; else echo "WORK is not set in this shell; remove the mktemp directory from exercise 1 by hand if you still want it gone" >&2; fi
   ```

   Expected output (illustrative):

   ```text
   namespace "cost-lab" deleted
   namespace "cost-lab-idle" deleted
   ```

   If you see something else: deleting a namespace can take a short while, and `NotFound` for a namespace means it is already gone. Confirm with `kubectl --context kind-lab get namespaces`. The `rm -rf` removes only the temporary directory created in exercise 1, and the guard skips it with a message when `WORK` is empty, for example in a new shell.

## Common mistakes

- Treating usage as what you pay for. On most clusters the reservation decides node count, so a quiet, over-requested service costs as much as a busy one.
- Cutting requests without looking at a busy period. You save money until the first peak, then pay in throttling and evictions. Measure over a representative window and keep a margin.
- Deleting an idle-looking namespace without asking. No running Pods does not mean no data, schedules or owners. Ask the owner label first, and find out what else lives there.
- Hiding flaky tests behind retries. Every run now costs more and the signal is weaker. Retry only on named infrastructure failures.
- Cleaning a registry with an age rule alone. It will one day remove a released image or the base of a running service. Exclude what is deployed or released and preview first.
- Forgetting data movement. Cross-region and outbound traffic is billed differently from compute, and the first sight of it is often the invoice.
- Quoting prices from memory in a design document. They differ by provider, region and model, and they change. Link the current pricing page and the date you read it.

## Check your understanding

1. Why do requests, rather than usage, drive node count on most managed clusters?
2. A service requests two CPUs and uses a tenth of one. What happens to its cost, and what might go wrong if you simply set the request to the average usage?
3. Which command lists CPU and memory requests for every Pod in every namespace?
4. Give two reasons a CI pipeline gets more expensive without anyone changing the application.
5. Why is deleting by age alone dangerous in a registry?
6. What two questions turn a new, unattended resource into something owned?

> [!question]- Answers
>
> 1. The scheduler places Pods by what they asked for, not by what they use. Reservations fill the nodes, so more nodes are needed, whatever the real load is.
> 2. It reserves capacity it does not use, so the cost stays high. Setting the request to the average usage risks throttling and eviction at peak, so size from a representative busy period, with a margin.
> 3. `kubectl --context kind-lab get pods -A -o custom-columns='NAMESPACE:.metadata.namespace,POD:.metadata.name,CPU_REQ:.spec.containers[*].resources.requests.cpu,MEM_REQ:.spec.containers[*].resources.requests.memory'`.
> 4. Any two of: longer serial pipelines, automatic retries on flaky tests, cache misses that repeat downloads and builds, and runs on changes that need none.
> 5. It can delete a released artifact or the image a running service needs for a rollback. Protect deployed and released versions, preview the result and use the platform's cleanup feature.
> 6. Who pays for this, and who turns it off? An owner label answers the first and a TTL, a schedule or a retention rule answers the second.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/feedback-one-on-ones-and-owning-your-growth|Career 16: Getting feedback, using your 1:1s and owning your growth]]. Next optional lesson: [[learn/case-file-debugging-a-production-style-failure|Career 18: Debugging a production-style failure as a case file]].

Senior reading: [[management/engineering-budget-planning]] for how a budget is set and defended, [[architecture/finops-cost-allocation-and-guardrails]] for allocation and guardrails, [[patterns/kubernetes-resource-requests-and-limits]] and [[patterns/kubernetes-autoscaling]] for sizing and scaling from data, [[patterns/artifactory-remote-repo-caching-for-ci]] for cutting repeated downloads in CI. Back to [[learn/index|the learning path]].

## Sources

- Kubernetes documentation, "Resource Management for Pods and Containers" (https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/): requests, limits and how the scheduler uses requests.
- Kubernetes documentation, kubectl reference (https://kubernetes.io/docs/reference/kubectl/): `get -o custom-columns`, `set resources`, `rollout status`, `top` and `describe node`.
- Docker documentation, `docker system df` (https://docs.docker.com/reference/cli/docker/system/df/) and `docker image prune` (https://docs.docker.com/reference/cli/docker/image/prune/).
- Google Cloud pricing documentation (https://cloud.google.com/pricing): billing models and network pricing for your products and regions.

Not re-checked on 2026-12-03; check for your version. The commands and outputs were not run for this page and are illustrative, and the links were not re-checked.
