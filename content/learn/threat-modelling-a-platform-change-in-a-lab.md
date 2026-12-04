---
title: "Career 22: Threat modelling a platform change in a lab"
description: "Threat-model a shared CI ServiceAccount and an admin route with STRIDE, write a threat register, then prove two controls in a kind cluster."
type: guide
tags:
  - learning
  - security
  - kubernetes
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 4.5 h | You need: [[learn/security-basics-for-devops|Security 01: Security basics every DevOps engineer must know]], [[learn/rbac-roles-bindings-and-least-privilege|Kubernetes 07: RBAC: Roles, bindings, ServiceAccounts, least privilege and a first audit]] and [[learn/kubernetes-network-policies-from-zero|Kubernetes 11: NetworkPolicy from zero: default deny, allow rules and proving them]] | Lab: Lab B (context `kind-lab`) only; no cloud resources

> [!info] Lab only, and not run for this page
> Everything here runs against the lab cluster only (context `kind-lab`) and touches no cloud resources. The commands and outputs were written from the Kubernetes documentation and were not run for this page, so every output block is illustrative. Whether kind's default network plugin enforces NetworkPolicy depends on your kind version; exercise 6 tests it first. The ingress authentication control is modelled on paper and not tested. What the built-in `edit` role contains depends on your Kubernetes version, so read it from your cluster.

This is the ticket that starts the lesson:

```text
Change request: shared deploy access and an admin page
  1. The shared CI pipeline must be able to deploy to two application
     namespaces, tm-app-a and tm-app-b. It will authenticate as one
     ServiceAccount, ci-deployer, living in the namespace tm-ci.
  2. Support staff need the admin page of the service in tm-app-a. Add
     an /admin route on the existing ingress that points at the admin
     Service there.
```

Nothing in it looks dangerous, and neither ask is exotic. Yet each crosses a boundary. The first decides what a token held by a CI system can reach inside the cluster. The second puts an administrative page one hop from the internet. A threat model for the change asks, before the merge, what each boundary now permits, writes the answer down, and tests whatever can be tested cheaply.

Sizing the model to the change, not the platform, is practical. A whole-system model gets scheduled quarterly and left to age. A change-sized one has a natural scope (the diff and what it touches), the decision makers are available, and the evidence is within reach: here you prove two controls on a laptop. The team process for larger sessions is in [[standards/platform-threat-modelling]] and is not repeated; this lesson rehearses its core loop so you can run it alone and follow a longer session.

## What you will learn

- Size a threat model to one change and leave the rest out.
- Draw a data-flow diagram with trust boundaries for a CI ServiceAccount and an admin route.
- Run STRIDE per boundary and keep the answers in a register with a status, an owner and a review date.
- Decide which claims to prove in a lab, which stay as design and which to accept in writing.
- Prove namespace-scoped RBAC and a NetworkPolicy, including an enforcement test before you believe the second.

## What a change-sized threat model is

The subject is one proposed change. The model covers whatever that change creates, widens or exposes: new identities, new grants, new network paths, new places where data crosses from one party's control to another's. Anything the change does not touch is out of scope, however interesting. That is what makes the exercise finish.

The output is small: a diagram, a register of the threats that matter, and a record of what you tested. Write the register for the person who reads it in a year. They will want to know why the pipeline has a Role instead of the built-in role everyone else uses, and whether anyone checked.

Four questions drive it. Who or what can act after this change that could not before? What can they reach? How would we notice misuse? Which of our answers have we tested? The last separates a threat model from a design review: a review says the controls are sensible, while a model keeps a list of which were demonstrated and which are still hopes. If the session needs more than about an hour, you probably have two changes, or you are modelling the platform by accident.

## The data-flow diagram

Start by drawing the flows. Processes, stores and external actors are boxes, flows are arrows labelled with what travels and how it authenticates, and trust boundaries go wherever control or privilege changes hands. Credentials are flows too.

```mermaid
flowchart LR
  subgraph TB1["Boundary 1: CI system"]
    runner["CI job with the<br/>ci-deployer token"]
  end
  internet(["Internet user"])
  subgraph CLUSTER["Lab cluster"]
    api["API server<br/>(RBAC decides)"]
    ingress["Ingress controller"]
    subgraph NSA["Namespace tm-app-a"]
      adminsvc["admin Service"]
      admin["admin Pod<br/>app=admin"]
      ops["ops Pod<br/>role=ops"]
    end
    subgraph NSB["Namespace tm-app-b"]
      appb["application Pods"]
    end
  end
  runner -- "TB1: HTTPS + ServiceAccount token" --> api
  api -- "TB2: Role or ClusterRole decides reach" --> NSA
  api -- "TB2" --> NSB
  internet -- "TB3: HTTPS to /admin" --> ingress
  ingress --> adminsvc --> admin
  appb -. "TB4: pod to pod, default allow" .-> admin
  ops --> admin
```

Four boundaries are marked. TB1 is where a job's token leaves the CI system and reaches the API server. TB2 is the decision the API server makes about what that token may do in each namespace. TB3 is the path from the internet to the admin Service. TB4 is the one nobody draws first: any Pod inside the cluster talking to the admin Pod directly.

The east-west arrow is the one most often missing from a first draft. Asked how users reach the page, people draw a north-south path, and the controls that come to mind (authentication at the ingress, a web application firewall) protect only that. For any internal service, ask who else can reach the port. Keep the diagram on one page, with its source in Git next to the register.

## STRIDE at each boundary

STRIDE names six kinds of threat: spoofing, tampering, repudiation, information disclosure, denial of service and elevation of privilege. Ask each at each boundary and write down the answers that are not a shrug. Most cells are uninteresting for a given change; the value is in the one or two per boundary that are not. Here is one worked line for each boundary.

Boundary 1, spoofing. Whoever holds the ci-deployer token is ci-deployer. A debug step that prints the environment into a job log, or a runner shared with less trusted projects, hands it to the wrong person. A short-lived token narrows the window and a long-lived one leaves it open until rotation, so check which your cluster issues. The lab has no CI system, so this row stays on paper.

Boundary 2, elevation of privilege and information disclosure. The grant decides what a stolen token is worth. A binding that reaches every namespace turns "deploys two applications" into "can read Secrets in the namespace that holds cluster add-ons". Exercises 3 to 5 prove this one.

Boundary 3, spoofing. If the ingress does not ask who is calling, anyone who finds the URL is a support engineer. The control is authentication in front of the route, which needs an identity provider a kind cluster lacks, so exercise 8 models it on paper.

Boundary 4, tampering and elevation of privilege. With default network behaviour a compromised Pod in tm-app-b can reach the admin Service and never touch the ingress, so the authentication designed for boundary 3 is bypassed without being broken. Exercises 6 and 7 prove the NetworkPolicy that closes it.

Repudiation and denial of service got no row here, and that is a judgement. The audit log names the ServiceAccount, not the person who triggered the pipeline, which a real register would note. A flood against a small admin page falls to whatever protects the ingress. Write down that you looked.

## The threat register

The register is a list in Git. Each entry has an ID that never changes, the boundary, the STRIDE categories, the threat as one sentence (who does what to what, with what result), the control, how it is verified, a status, an owner and a review date.

Keep the status to three values and mean them:

- verified in lab: a command you ran, with its output, shows the control working in a cluster of the kind you described.
- designed only: the control exists as a design or a manifest, and nobody has demonstrated it. The entry says what evidence would close it.
- accepted: the team knows the threat is there and has decided to live with it. An accepted entry names who accepted it and when it will be looked at again.

An entry can start as designed only and move to verified when you have output. It cannot skip the evidence. "Mitigated because the manifest exists" is the commonest false status, and it is how a policy that does nothing sits in a register for a year.

For a change this small, a one-page summary above the register keeps the model readable in a pull request:

```text
Change threat model: one page
Change:        <one sentence, with the ticket link>
Date, people:  <who was in the room>
Diagram:       <link to the diagram source in the repo>
Boundaries:    TB1 ... TB4, one line each
Register:      <link to the register file; counts by status>
Tested:        <commands run, with date and cluster; link to output>
Not tested:    <what stays on paper, and what evidence closes it>
Decision:      <what was approved, with conditions>
Review date:   <when this is looked at again, and what triggers an earlier look>
```

The "Not tested" line earns trust. A model claiming everything was checked is either very small or optimistic.

## Choosing what to prove and what to accept

The three statuses are three bets about evidence.

| Status          | Evidence you need                                            | How it goes wrong                                                                |
| --------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| verified in lab | The command, its output, the date and the cluster            | The lab differs from production in the one way that matters, and nobody rechecks |
| designed only   | A statement of the test that would close it, and who runs it | It stays designed only for ever and is read as done                              |
| accepted        | A named person, a date and a review trigger                  | Whoever was in the room accepts it and nobody remembers why                      |

Three tests decide what to prove. Is it cheap to test? A `can-i` check takes seconds. Is it expensive to be wrong about? A grant that reaches every namespace is. Is it easy to get wrong silently? A NetworkPolicy is the textbook case: the API server stores a policy that no component enforces, and it looks exactly like a working one. Controls that fail all three, such as an identity provider integration that needs a real tenant, stay designed only.

Accepting is a legitimate outcome if it is explicit. This lesson's case has one: a deployer that may create Deployments in a namespace can run a Pod that mounts any Secret there. Admission controls and reviews narrow that, but it cannot vanish while the pipeline may deploy. An accepted row with an owner is more honest than a Role with no `secrets` rule implying it is closed.

## Three choices where people split

STRIDE or attack trees. STRIDE is a checklist applied at boundaries: quick, good at making you look where you would not, weak at chains because each row stands alone. An attack tree starts from a goal ("read every Secret in the cluster") and grows the routes to it, finding multi-step paths at more cost per goal. I use STRIDE for the rows and a small tree when one goal has several plausible routes. Shostack's book covers both, and people who have read it still disagree about where to start.

Per-change or periodic models. Per-change models happen while a decision is cheap to alter, but they are local: two safe changes can combine into a path neither session saw. Periodic system models catch combinations and decay without triggers. Many teams keep a baseline plus a delta per change, and argue about whether the delta gates the merge. I lean towards a gate for changes that create identities or open network paths, and a pull request note for the rest.

How much to write down. Forty rows nobody rereads are worse than ten someone checks at every upgrade. The opposing view is that thin records lose the reasoning that made a decision defensible. My compromise is thin rows, with a longer note only where a decision had real alternatives.

## The ticket that said "it only deploys"

This is how the ticket from the top went for one platform team (the change request is invented). Days are counted from the day the request arrived.

### Day 0: a quick review

The engineer who owned the pipeline wanted the shortest route to a working deploy: a ClusterRoleBinding from the ServiceAccount to the built-in `edit` role. The reviewer saw a built-in role and one named ServiceAccount and approved within minutes, because the pipeline only deploys and the team already gave `edit` to people. Neither was careless. But the ticket said two namespaces and the diff named none, because a ClusterRoleBinding applies everywhere. Intent and implementation disagreed, and the review looked at only one.

### Day 1: forty-five minutes on a whiteboard

Before the merge, a colleague who had recently read the team's threat modelling standard asked for a time-boxed session. The reviewer agreed, without enthusiasm. The first diagram had two paths: the CI job to the API server, and the internet to the admin Service through the ingress. Then the colleague asked who else could reach the admin Service. Any Pod, since the namespace had no policies. The diagram gained an arrow, and the authentication everyone had in mind covered one path of two.

For the ServiceAccount, someone asked what `edit` contains. The engineer reproduced the binding in a local kind cluster and ran an `auth can-i` check as the ServiceAccount. It could read Secrets in `kube-system`. That became the first register row.

### Fork 1: how narrow should the grant be

Two options. RoleBindings to `edit` in the two namespaces: ten minutes, no cross-namespace reach, but Secrets in both namespaces and anything a later CRD adds to `edit` through aggregation. A custom Role: an afternoon to find the verbs the pipeline used, with a risk of breaking the deploy job, but twenty lines a reviewer could compare with what the pipeline does. They chose the custom Role.

The cost arrived on Day 2, when the first staging deploy failed. The job ran `helm upgrade`, and Helm stores release records as Secrets in the release namespace by default (check the Helm documentation for your version), which a Role without Secret access cannot write.

The engineer's first instinct was to add `secrets` to the Role. The register row stopped that: it said the pipeline had no Secret access, so changing it meant reopening the row. One colleague argued for adding namespace-scoped Secret access anyway, because a pipeline that can create Pods can mount any Secret in the namespace. The engineer agreed as far as it went, but refusing `get` still blocked reads in other namespaces and in `kube-system`, and kept a leaked token from being a trivial credential dump. The team switched to `helm template` plus a plain apply, giving up Helm's release history in the cluster, and recorded the in-namespace reach as an accepted risk. Reasonable engineers split on this fork. I would take the same side again and would not call the other wrong.

### Fork 2: how to protect the admin route

Authentication at the ingress, through the company identity provider, was the right control for the north-south path and needed another team for a couple of weeks. A NetworkPolicy on the admin Pods, allowing ingress only from operations-tooling Pods in the same namespace, closed the east-west path in about a day. They cover different paths, so they were not alternatives, but only one fitted before launch. The team shipped the Service and the policy first and held the ingress route back until the authentication was designed and reviewed.

### The test that printed the wrong thing

The enforcement test required before trusting the new policy printed a success where a timeout was expected. The staging cluster already held default-deny policies in several namespaces, and an older register row counted them as mitigating a metadata-access threat. Enforcement had never been switched on, so none of them had done anything. The fix was a cluster-level change with its own request; the new policy stayed designed only until it landed, and the older rows dropped from mitigated to designed only. That was uncomfortable and it was the most valuable finding of the session. It came from the order of operations: test enforcement first, then write the policy.

Two smaller misses: the missing east-west arrow, and a model that assumed a plain apply where the real job ran Helm.

### What the engineer would change next time

Read the role from the cluster before approving a binding to it. Draw the east-west flow first for any internal admin service. Run the enforcement test as part of every cluster's acceptance checks. Model the tool the pipeline really runs. Date every status so a verified-in-lab claim ages visibly.

## How these models go wrong

The register where everything is verified and nothing is designed only. Real changes leave something open, so a clean register usually means statuses came from manifests. Ask to see the command behind any row.

Statuses with no dates, and owners that read "security". Nobody owns the control, and it decays at the next upgrade. If every review date is the same, the dates were filled in to satisfy a template.

A diagram of only the happy paths. If every arrow is one the design intended, the model asked what the system should do and not what it permits. Count the arrows between workloads; there should be some.

A session that grows. When a forty-five minute change model starts on the platform's tenancy design, park that as its own item and return to the diff.

Lab results quoted as production facts. "Verified in lab" is accurate and narrow; as "verified" in a summary it loses the qualification.

## When I would not do a formal model

A change that sits entirely inside a boundary you have already modelled does not need a fresh session. A third application namespace that gets the same Role and policies as the first two is a review against the register. Token rotations, image bumps and replica counts do not warrant one either.

During an incident I skip the formal version, make the smallest safe change, write down what I assumed, and hold the model within a few days. Skipping it for good is the mistake. And if the decision is already made and the session exists to justify it, the model is theatre; argue the decision openly instead.

## Hands-on exercises

Run these in Lab B, the kind cluster `lab` with context `kind-lab`. Every `kubectl` command pins `--context kind-lab`, and the one cluster-scoped object the lesson creates has a `lab-` prefix and is removed in the cleanup. The commands work in zsh and Bash; outputs are illustrative.

1. **Set up.** Set a working directory first, check the context, then create the three namespaces.

   ```bash
   WORK="$(mktemp -d)"
   [ "$(kubectl config current-context)" = kind-lab ] || echo "WARNING: current context is not kind-lab; every command below still pins --context kind-lab" >&2
   kubectl --context kind-lab create namespace tm-ci
   kubectl --context kind-lab create namespace tm-app-a
   kubectl --context kind-lab create namespace tm-app-b
   echo "$WORK"
   ```

   Expected output (illustrative):

   ```text
   namespace/tm-ci created
   namespace/tm-app-a created
   namespace/tm-app-b created
   /tmp/tmp.k3Xq9Lw2aB
   ```

   If you see something else: a `WARNING` changes nothing because every command pins the context, but check that a `kind-lab` context exists. `AlreadyExists` means an earlier run left a namespace. A connection error means the cluster is down; see [[learn/lab-setup|Start 01: Set up your lab]]. In a new shell `WORK` is empty, so run the first line again.

2. **Draw and write before you touch RBAC.** On paper or in a file, redraw the data flow without looking, with four boundaries. Then create the register file and fill three entries in your own words: the ServiceAccount's reach, the pod-to-pod path to the admin Service, and the unauthenticated admin route.

   ```bash
   cat > "$WORK/register.yaml" <<'EOF'
   # status is one of: verified in lab | designed only | accepted
   entries:
     - id: TM-001
       boundary: ""
       stride: ""
       threat: ""
       control: ""
       verification: ""
       status: designed only
       owner: ""
       review_date: ""
     - id: TM-002
       boundary: ""
       stride: ""
       threat: ""
       control: ""
       verification: ""
       status: designed only
       owner: ""
       review_date: ""
     - id: TM-003
       boundary: ""
       stride: ""
       threat: ""
       control: ""
       verification: ""
       status: designed only
       owner: ""
       review_date: ""
   EOF
   ```

   Expected: three entries and a diagram with an arrow from tm-app-b to the admin Pod. Compare with the sample only after writing your own.

   > [!note]- A sample register to compare with
   >
   > ```yaml
   > entries:
   >   - id: TM-001
   >     boundary: TB2 ServiceAccount to namespaces
   >     stride: E, I
   >     threat: The ci-deployer token can act outside tm-app-a and tm-app-b, including reading Secrets, because the grant is cluster-wide.
   >     control: A Role and RoleBinding in each target namespace, and no ClusterRoleBinding.
   >     verification: auth can-i checks with --as for deployments (yes in two namespaces) and secrets (no everywhere).
   >     status: designed only
   >     owner: platform-team
   >     review_date: 2027-03-03
   >   - id: TM-002
   >     boundary: TB4 pod to pod
   >     stride: T, E
   >     threat: Any Pod in another namespace can call the admin Service directly and never pass the ingress.
   >     control: A NetworkPolicy on app=admin allowing ingress only from role=ops Pods in tm-app-a.
   >     verification: Enforcement test first, then wget from tm-app-b (times out) and from an ops Pod in tm-app-a (succeeds).
   >     status: designed only
   >     owner: platform-team
   >     review_date: 2027-03-03
   >   - id: TM-003
   >     boundary: TB3 internet to ingress to admin Service
   >     stride: S, E, I
   >     threat: Anyone who finds the /admin URL can use the admin page, because the ingress does not ask who they are.
   >     control: Authentication in front of the route.
   >     verification: None yet.
   >     status: designed only
   >     owner: platform-team
   >     review_date: 2027-03-03
   > ```
   >
   > The review dates are examples. Use your own, a few months out.

   If you see something else: if all three entries are about RBAC, you probably drew only the intended paths; ask who else can reach the admin Service. The token itself is a fourth real row with no lab proof; add it as `designed only` if you like.

3. **Apply the proposed design.** Create the ServiceAccount and the cluster-wide binding to `edit`, as the original pull request did.

   ```bash
   kubectl --context kind-lab -n tm-ci create serviceaccount ci-deployer
   kubectl --context kind-lab create clusterrolebinding lab-ci-deployer-edit --clusterrole=edit --serviceaccount=tm-ci:ci-deployer
   kubectl --context kind-lab get clusterrolebinding lab-ci-deployer-edit -o wide
   ```

   Expected output (illustrative):

   ```text
   serviceaccount/ci-deployer created
   clusterrolebinding.rbac.authorization.k8s.io/lab-ci-deployer-edit created
   NAME                   ROLE               AGE   USERS   GROUPS   SERVICEACCOUNTS
   lab-ci-deployer-edit   ClusterRole/edit   2s                     tm-ci/ci-deployer
   ```

   If you see something else: `Forbidden` means your user cannot create bindings (the kind admin user normally can). `AlreadyExists` means a leftover binding; the cleanup removes it.

4. **Prove the threat.** Ask the API server what the ServiceAccount may do, using impersonation (your user needs impersonation rights, which the kind admin user normally has).

   ```bash
   SA=system:serviceaccount:tm-ci:ci-deployer
   kubectl --context kind-lab auth can-i create deployments -n tm-app-a --as="$SA"
   kubectl --context kind-lab auth can-i get secrets -n kube-system --as="$SA"
   kubectl --context kind-lab auth can-i get secrets --all-namespaces --as="$SA"
   kubectl --context kind-lab auth can-i --list -n tm-app-a --as="$SA" | grep -E '^(Resources|secrets|deployments\.apps)[[:space:]]'
   ```

   Expected output (illustrative; the verb lists depend on your Kubernetes version):

   ```text
   yes
   yes
   yes
   Resources         Non-Resource URLs   Resource Names   Verbs
   secrets           []                  []               [create delete deletecollection patch update get list watch]
   deployments.apps  []                  []               [create delete deletecollection patch update get list watch]
   ```

   The first answer is what the ticket asked for. The second and third are the finding: a pipeline that "only deploys" can read Secrets in `kube-system` and everywhere else. The rules inside `edit` differ between Kubernetes versions, so read yours with `kubectl --context kind-lab get clusterrole edit -o yaml` and check the RBAC documentation; see also [[learn/rbac-roles-bindings-and-least-privilege#The built-in roles and aggregation|the RBAC lesson]].

   If you see something else: `no` on the first line means the binding did not take. An impersonation error means your user may not use `--as`. A grep that prints only the header means your version names resources differently; read the whole `--list` output.

5. **Apply the control.** Grants are additive, so you remove access by removing the grant. In production, create the narrow grant and verify it before deleting the wide one; do the same here. The Role manages Deployments, Services and ConfigMaps and reads ReplicaSets. It has no rule for Secrets and no `delete` (a pruning pipeline would need it), a deliberate choice to revisit with the pipeline's owners.

   ```bash
   for ns in tm-app-a tm-app-b; do
   kubectl --context kind-lab apply -n "$ns" -f - <<'EOF'
   apiVersion: rbac.authorization.k8s.io/v1
   kind: Role
   metadata:
     name: ci-deployer
   rules:
     - apiGroups: ["apps"]
       resources: ["deployments"]
       verbs: ["get", "list", "watch", "create", "update", "patch"]
     - apiGroups: ["apps"]
       resources: ["replicasets"]
       verbs: ["get", "list", "watch"]
     - apiGroups: [""]
       resources: ["services", "configmaps"]
       verbs: ["get", "list", "watch", "create", "update", "patch"]
   ---
   apiVersion: rbac.authorization.k8s.io/v1
   kind: RoleBinding
   metadata:
     name: ci-deployer
   subjects:
     - kind: ServiceAccount
       name: ci-deployer
       namespace: tm-ci
   roleRef:
     apiGroup: rbac.authorization.k8s.io
     kind: Role
     name: ci-deployer
   EOF
   done
   kubectl --context kind-lab delete clusterrolebinding lab-ci-deployer-edit
   SA=system:serviceaccount:tm-ci:ci-deployer
   for ns in tm-app-a tm-app-b kube-system; do
     echo "== $ns"
     echo "create deployments: $(kubectl --context kind-lab auth can-i create deployments -n "$ns" --as="$SA")"
     echo "get secrets:        $(kubectl --context kind-lab auth can-i get secrets -n "$ns" --as="$SA")"
   done
   echo "get secrets, all namespaces: $(kubectl --context kind-lab auth can-i get secrets --all-namespaces --as="$SA")"
   ```

   Expected output (illustrative):

   ```text
   role.rbac.authorization.k8s.io/ci-deployer created
   rolebinding.rbac.authorization.k8s.io/ci-deployer created
   role.rbac.authorization.k8s.io/ci-deployer created
   rolebinding.rbac.authorization.k8s.io/ci-deployer created
   clusterrolebinding.rbac.authorization.k8s.io "lab-ci-deployer-edit" deleted
   == tm-app-a
   create deployments: yes
   get secrets:        no
   == tm-app-b
   create deployments: yes
   get secrets:        no
   == kube-system
   create deployments: no
   get secrets:        no
   get secrets, all namespaces: no
   ```

   Update the register by hand: set TM-001 to `verified in lab` and put the commands and today's date in its `verification` field. Then record what the Role does not close as an `accepted` entry:

   ```bash
   cat >> "$WORK/register.yaml" <<'EOF'
     - id: TM-004
       boundary: TB2 ServiceAccount to namespaces
       stride: I, E
       threat: A deployer that may create Deployments in a namespace can run a Pod that mounts any Secret in that namespace.
       control: None beyond the Role. Review the Roles and the Pod Security settings of both namespaces on each change.
       verification: Not tested; it follows from what create on deployments means.
       status: accepted
       owner: platform-team, accepted by the team lead
       review_date: 2027-03-03
   EOF
   ```

   If you see something else: a `yes` for secrets means another binding grants it; run `kubectl --context kind-lab get clusterrolebindings -o wide | grep ci-deployer` and list the RoleBindings in the namespace. If the old answer persists, wait a few seconds and repeat.

6. **Deploy the admin backend, after an enforcement test.** Before trusting the next result, test that this cluster drops traffic when told to, using the approach from [[learn/kubernetes-network-policies-from-zero|Kubernetes 11]]. First a helper that prints `OK` or the error line and leaves your shell running.

   ```bash
   probe() {
     local out
     if [ "$(kubectl --context kind-lab -n "$1" get pod "$2" -o jsonpath='{.status.phase}' 2>/dev/null)" = Running ]; then
       out="$(kubectl --context kind-lab -n "$1" exec "$2" -- wget -T 3 -qO- "$3" 2>&1)" && echo "OK   $2 -> $3" || echo "FAIL $2 -> $3 : $(echo "$out" | tail -n 1)"
     else
       echo "ERROR $2 is not a Running Pod in $1: no test was made" >&2
     fi
   }
   ```

   Next a scratch namespace with a server and a client, and a default-deny ingress policy applied after one successful call. The server is `python:3.12-slim` serving an empty read-only directory as a non-root user; nginx is avoided because it runs as root by default.

   ```bash
   kubectl --context kind-lab create namespace tm-scratch
   kubectl --context kind-lab apply -f - <<'EOF'
   apiVersion: v1
   kind: Pod
   metadata:
     name: echo
     namespace: tm-scratch
     labels:
       app: echo
   spec:
     automountServiceAccountToken: false
     securityContext:
       runAsNonRoot: true
       runAsUser: 10001
       runAsGroup: 10001
       seccompProfile:
         type: RuntimeDefault
     containers:
       - name: echo
         image: python:3.12-slim
         command: ["python3", "-m", "http.server", "8080", "--directory", "/srv/empty"]
         ports:
           - containerPort: 8080
         resources:
           requests:
             cpu: 20m
             memory: 32Mi
           limits:
             cpu: 100m
             memory: 128Mi
         securityContext:
           allowPrivilegeEscalation: false
           readOnlyRootFilesystem: true
           capabilities:
             drop: ["ALL"]
         volumeMounts:
           - name: empty
             mountPath: /srv/empty
             readOnly: true
     volumes:
       - name: empty
         emptyDir: {}
   ---
   apiVersion: v1
   kind: Service
   metadata:
     name: echo
     namespace: tm-scratch
   spec:
     selector:
       app: echo
     ports:
       - port: 8080
         targetPort: 8080
   ---
   apiVersion: v1
   kind: Pod
   metadata:
     name: client
     namespace: tm-scratch
   spec:
     automountServiceAccountToken: false
     securityContext:
       runAsNonRoot: true
       runAsUser: 10001
       runAsGroup: 10001
       seccompProfile:
         type: RuntimeDefault
     containers:
       - name: client
         image: busybox:1.36
         command: ["sleep", "3600"]
         resources:
           requests:
             cpu: 10m
             memory: 16Mi
           limits:
             cpu: 50m
             memory: 32Mi
         securityContext:
           allowPrivilegeEscalation: false
           readOnlyRootFilesystem: true
           capabilities:
             drop: ["ALL"]
   EOF
   kubectl --context kind-lab -n tm-scratch wait --for=condition=Ready pod/echo pod/client --timeout=120s
   probe tm-scratch client http://echo.tm-scratch.svc:8080
   kubectl --context kind-lab apply -f - <<'EOF'
   apiVersion: networking.k8s.io/v1
   kind: NetworkPolicy
   metadata:
     name: default-deny-ingress
     namespace: tm-scratch
   spec:
     podSelector: {}
     policyTypes: ["Ingress"]
   EOF
   sleep 5
   probe tm-scratch client http://echo.tm-scratch.svc:8080
   ```

   Expected output on a cluster that enforces policy (illustrative):

   ```text
   OK   client -> http://echo.tm-scratch.svc:8080
   FAIL client -> http://echo.tm-scratch.svc:8080 : wget: download timed out
   ```

   If the second line also says `OK`, this cluster does not enforce NetworkPolicy and exercise 7 would prove nothing. Set TM-002 to `designed only`, write "enforcement test failed on this cluster" in its `verification` field, and use a cluster with an enforcing plugin as described in Kubernetes 11. Record nothing from exercise 7 as proof.

   If you see something else: `ImagePullBackOff` means the nodes cannot pull the image; pull it on the host and run `kind load docker-image python:3.12-slim --name lab`. For `bad address`, try the full name `echo.tm-scratch.svc.cluster.local`.

   Then remove the scratch namespace and deploy the real thing: an admin Deployment and Service in `tm-app-a` and three test Pods. `probe-b` is in `tm-app-b` and carries `role=ops` on purpose, to show the policy is about the namespace and not only the label. `probe-ops` has the label in `tm-app-a`; `probe-plain` has none.

   ```bash
   kubectl --context kind-lab delete namespace tm-scratch
   kubectl --context kind-lab apply -f - <<'EOF'
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: admin
     namespace: tm-app-a
     labels:
       app: admin
   spec:
     replicas: 1
     selector:
       matchLabels:
         app: admin
     template:
       metadata:
         labels:
           app: admin
       spec:
         automountServiceAccountToken: false
         securityContext:
           runAsNonRoot: true
           runAsUser: 10001
           runAsGroup: 10001
           seccompProfile:
             type: RuntimeDefault
         containers:
           - name: admin
             image: python:3.12-slim
             command: ["python3", "-m", "http.server", "8080", "--directory", "/srv/empty"]
             ports:
               - containerPort: 8080
             resources:
               requests:
                 cpu: 20m
                 memory: 32Mi
               limits:
                 cpu: 100m
                 memory: 128Mi
             securityContext:
               allowPrivilegeEscalation: false
               readOnlyRootFilesystem: true
               capabilities:
                 drop: ["ALL"]
             volumeMounts:
               - name: empty
                 mountPath: /srv/empty
                 readOnly: true
         volumes:
           - name: empty
             emptyDir: {}
   ---
   apiVersion: v1
   kind: Service
   metadata:
     name: admin
     namespace: tm-app-a
   spec:
     selector:
       app: admin
     ports:
       - port: 8080
         targetPort: 8080
   ---
   apiVersion: v1
   kind: Pod
   metadata:
     name: probe-b
     namespace: tm-app-b
     labels:
       role: ops
   spec:
     automountServiceAccountToken: false
     securityContext:
       runAsNonRoot: true
       runAsUser: 10001
       runAsGroup: 10001
       seccompProfile:
         type: RuntimeDefault
     containers:
       - name: probe
         image: busybox:1.36
         command: ["sleep", "3600"]
         resources:
           requests:
             cpu: 10m
             memory: 16Mi
           limits:
             cpu: 50m
             memory: 32Mi
         securityContext:
           allowPrivilegeEscalation: false
           readOnlyRootFilesystem: true
           capabilities:
             drop: ["ALL"]
   ---
   apiVersion: v1
   kind: Pod
   metadata:
     name: probe-ops
     namespace: tm-app-a
     labels:
       role: ops
   spec:
     automountServiceAccountToken: false
     securityContext:
       runAsNonRoot: true
       runAsUser: 10001
       runAsGroup: 10001
       seccompProfile:
         type: RuntimeDefault
     containers:
       - name: probe
         image: busybox:1.36
         command: ["sleep", "3600"]
         resources:
           requests:
             cpu: 10m
             memory: 16Mi
           limits:
             cpu: 50m
             memory: 32Mi
         securityContext:
           allowPrivilegeEscalation: false
           readOnlyRootFilesystem: true
           capabilities:
             drop: ["ALL"]
   ---
   apiVersion: v1
   kind: Pod
   metadata:
     name: probe-plain
     namespace: tm-app-a
   spec:
     automountServiceAccountToken: false
     securityContext:
       runAsNonRoot: true
       runAsUser: 10001
       runAsGroup: 10001
       seccompProfile:
         type: RuntimeDefault
     containers:
       - name: probe
         image: busybox:1.36
         command: ["sleep", "3600"]
         resources:
           requests:
             cpu: 10m
             memory: 16Mi
           limits:
             cpu: 50m
             memory: 32Mi
         securityContext:
           allowPrivilegeEscalation: false
           readOnlyRootFilesystem: true
           capabilities:
             drop: ["ALL"]
   EOF
   kubectl --context kind-lab -n tm-app-a rollout status deployment/admin --timeout=120s
   kubectl --context kind-lab -n tm-app-a wait --for=condition=Ready pod/probe-ops pod/probe-plain --timeout=120s
   kubectl --context kind-lab -n tm-app-b wait --for=condition=Ready pod/probe-b --timeout=120s
   probe tm-app-b probe-b http://admin.tm-app-a.svc:8080
   probe tm-app-a probe-ops http://admin.tm-app-a.svc:8080
   probe tm-app-a probe-plain http://admin.tm-app-a.svc:8080
   ```

   Expected output (illustrative): three `OK` lines. Under default behaviour every Pod reaches the admin Pod, which is the TB4 finding running.

   If you see something else: `Pending` with `Insufficient cpu` means a small kind node, so lower the requests. `Connection refused` means the request arrived and nothing answered; check `kubectl --context kind-lab -n tm-app-a logs deployment/admin`. For `bad address`, use the full `.svc.cluster.local` form.

7. **Apply the NetworkPolicy and test both sides.** The policy selects the admin Pods and allows ingress on their port only from `role=ops` Pods. A peer with `podSelector` alone means the policy's own namespace, which is why `probe-b` should be refused despite its label.

   ```bash
   kubectl --context kind-lab apply -f - <<'EOF'
   apiVersion: networking.k8s.io/v1
   kind: NetworkPolicy
   metadata:
     name: admin-ops-only
     namespace: tm-app-a
   spec:
     podSelector:
       matchLabels:
         app: admin
     policyTypes: ["Ingress"]
     ingress:
       - from:
           - podSelector:
               matchLabels:
                 role: ops
         ports:
           - protocol: TCP
             port: 8080
   EOF
   sleep 5
   probe tm-app-b probe-b http://admin.tm-app-a.svc:8080
   probe tm-app-a probe-plain http://admin.tm-app-a.svc:8080
   probe tm-app-a probe-ops http://admin.tm-app-a.svc:8080
   kubectl --context kind-lab -n tm-app-a describe networkpolicy admin-ops-only
   ```

   Expected output on an enforcing cluster (illustrative):

   ```text
   FAIL probe-b -> http://admin.tm-app-a.svc:8080 : wget: download timed out
   FAIL probe-plain -> http://admin.tm-app-a.svc:8080 : wget: download timed out
   OK   probe-ops -> http://admin.tm-app-a.svc:8080
   ```

   The describe output should show one ingress peer. Update the register: if the enforcement test blocked traffic, set TM-002 to `verified in lab` with the three probes and the date; if not, it stays `designed only`.

   If you see something else: if `probe-b` succeeds, either the cluster does not enforce (exercise 6) or the policy did not select the admin Pod; check `kubectl --context kind-lab -n tm-app-a get pods --show-labels`. A drop is a timeout; an instant refusal is not a policy drop.

8. **Write the paper control.** Ingress authentication is modelled, not tested. Replace TM-003 by hand with an entry that says so and says what would close it. This is one wording.

   ```yaml
   - id: TM-003
     boundary: TB3 internet to ingress to admin Service
     stride: S, E, I
     threat: Anyone who finds the /admin URL can use the admin page, because the ingress does not ask who they are.
     control: Authentication in front of the route, enforced at the ingress layer, and the admin Pod reachable only through it (TM-002).
     verification: Designed only, not tested in this lab. A kind cluster has no identity provider integration.
     evidence_to_close: In the real environment, an unauthenticated request from outside the cluster is refused, a request with a valid identity from the support group is accepted, and the access log shows who made it. Reviewed by the owner of the identity integration.
     status: designed only
     owner: platform-team
     review_date: 2027-03-03
   ```

   Then count the statuses, a quick check that the register is not claiming more than you tested.

   ```bash
   grep -hE '^ +status:' "$WORK/register.yaml" | sort | uniq -c
   ```

   Expected output (illustrative):

   ```text
      1 status: accepted
      1 status: designed only
      2 status: verified in lab
   ```

   If you see something else: a register that is all `verified in lab` should make you suspicious, since the ingress control cannot be verified here.

9. **Clean up.** Delete the namespaces, remove any leftover cluster-scoped binding, and remove the working directory only if it is a `mktemp` path. Copy the register somewhere permanent first if you want to keep it.

   ```bash
   kubectl --context kind-lab delete namespace tm-ci tm-app-a tm-app-b tm-scratch --ignore-not-found
   kubectl --context kind-lab delete clusterrolebinding lab-ci-deployer-edit --ignore-not-found
   kubectl --context kind-lab get clusterrolebinding lab-ci-deployer-edit
   case "${WORK:-}" in */tmp.*) [ -d "$WORK" ] && rm -rf "$WORK" ;; *) echo "WORK is not a mktemp path; not removing anything" >&2 ;; esac
   ```

   Expected output (illustrative):

   ```text
   namespace "tm-ci" deleted
   namespace "tm-app-a" deleted
   namespace "tm-app-b" deleted
   Error from server (NotFound): clusterrolebindings.rbac.authorization.k8s.io "lab-ci-deployer-edit" not found
   ```

   If you see something else: namespace deletion can take a moment, and `NotFound` means it is gone. If the `case` prints the warning, `WORK` is empty in this shell and nothing was removed.

## Common mistakes

- Writing the register after the decision. The rows then describe what was chosen, not what was weighed. Write them during the session and let them change the answer.
- Marking a control verified because its manifest exists. It may be wrong, shadowed by another grant or not enforced. Set the status from a command and its output.
- Applying policies without an enforcement test. The API server stores them either way, so test every cluster first.
- Testing only the allowed path. A policy that allows everything passes the intended client. Test one that must be refused, and one with the right label in the wrong namespace.
- Modelling the pipeline you wish you had. If the real job runs Helm, the model must include what Helm needs.
- Accepting a risk with no owner or date. It will be read as approved by everyone.

## Check your understanding

1. The ClusterRoleBinding names one ServiceAccount. Why does it still fail the ticket's intent?
2. Ingress authentication works perfectly. How can the admin page still be reached without authenticating?
3. What separates `verified in lab` from `accepted`, and why must a `designed only` row say what would close it?
4. Your enforcement test prints `OK` after the default-deny policy. What do you record, and what do you stop doing?
5. The Role has no Secret rule but can create Deployments. What residual threat is left, and where does it go?
6. Name a change you would not model formally, and what you would do instead.

> [!question]- Answers
>
> 1. A ClusterRoleBinding grants its role in every namespace, so the one subject gets `edit` everywhere. The diff named no namespaces at all.
> 2. It protects only the path through the ingress. A Pod can reach the admin Service directly; a NetworkPolicy closes that path.
> 3. `verified in lab` is a command and its output showing the control working in a cluster of the described kind. `accepted` is a named person tolerating a known threat until a review date. A `designed only` row states its closing evidence so it is not read as done.
> 4. Record `designed only`, noting the failed enforcement test, and stop treating any policy on that cluster as protection until enforcement is on and the test passes.
> 5. It can still mount any Secret in its namespace through a Pod. Record an `accepted` row with an owner and review date, and list mitigations such as admission controls.
> 6. A third namespace with the same Role, binding and policies as the first two: review it against the existing register and run the same tests.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/rehearsing-a-zero-downtime-schema-migration|Career 21: Rehearsing a zero-downtime schema migration]]. Next optional lesson: [[learn/reading-and-writing-an-rfc-for-a-risky-change|Career 23: Reading and writing an RFC for a risky change]].

Senior reading: [[standards/platform-threat-modelling]] for the team process, [[patterns/kubernetes-network-policies]] for rolling policies out on GKE, [[architecture/iam-groups-and-ci-workload-identity-federation]] for CI identities in the cloud, [[architecture/east-west-service-security-gke]] for service-to-service paths and [[compliance/access-reviews-gcp-and-gke]] for reviewing grants afterwards. Back to [[learn/index|the learning path]].

## Sources

- Kubernetes documentation, "Using RBAC Authorization" (https://kubernetes.io/docs/reference/access-authn-authz/rbac/): Roles, bindings, the user-facing roles and aggregation.
- Kubernetes documentation, "Network Policies" (https://kubernetes.io/docs/concepts/services-networking/network-policies/): plugin requirement, ingress isolation and the selector forms.
- Kubernetes documentation, kubectl reference (https://kubernetes.io/docs/reference/kubectl/): `auth can-i`, impersonation with `--as`, `wait` and `exec`.
- OWASP Threat Modeling Cheat Sheet (https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html): the data-flow and STRIDE method.
- Threat Modeling Manifesto (https://www.threatmodelingmanifesto.org/): the values and principles behind the practice.
- Adam Shostack, Threat Modeling: Designing for Security (Wiley, 2014): STRIDE, data-flow diagrams, attack trees.

The sources were not re-checked on 2026-12-03.

## Related

- [[standards/platform-threat-modelling]]
- [[learn/security-basics-for-devops]]
- [[learn/rbac-roles-bindings-and-least-privilege]]
- [[learn/kubernetes-network-policies-from-zero]]
