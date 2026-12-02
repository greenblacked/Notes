---
title: Hardening Argo CD as a deployment control plane
description: Operate Argo CD as the one place that can change production, with SSO, RBAC in argocd-rbac-cm, no local admin, TLS at a private ingress, one AppProject per team, sync windows, scoped credentials and reviewed ApplicationSets.
type: pattern
tags:
  - patterns
  - kubernetes
  - gitops
  - security
created: 2026-12-02
modified: 2026-12-02
draft: false
---

This pattern treats Argo CD as what it is in a GitOps platform: the one workload whose credentials can create, change and delete anything in every cluster it manages. A compromised Argo CD, or a person with too much access to it, bypasses every review you put in front of Git. It is written for senior DevOps engineers who already run Argo CD. The basics (what an Application is, a first sync, drift, rollback and a short introduction to AppProjects) are in [[learn/gitops-with-argo-cd]]; the approval and four-eyes side is in [[compliance/separation-of-duties-in-deployments]]; this note does not repeat either. It adds the controls you operate: identity, RBAC, the ingress, project boundaries, sync windows, credential scope and ApplicationSet review. The decision to use Argo CD is [[adr/0001-gitops-with-argocd]], and the comparison with Flux is [[tools/argocd-vs-flux]].

> [!info] Scope and sources
> Written against the Argo CD operator manual ([argo-cd.readthedocs.io](https://argo-cd.readthedocs.io)): user management, RBAC configuration, projects, sync windows, ApplicationSet security and the ingress configuration page. Examples assume a GKE cluster with Argo CD installed in the `argocd` namespace from a pinned release, and an OIDC identity provider.

> [!note] Not verified
> The claims below were written from documentation knowledge and were not checked against a running Argo CD or the current docs. In particular the exact field names and value formats of `argocd-rbac-cm` (`policy.csv`, `policy.default`, `scopes`), the AppProject `roles` and `syncWindows` fields, the `argocd-cm` OIDC and Dex keys, the labels on repository and cluster Secrets, and the ApplicationSet controller flags. They change between releases. Check each against the documentation for the exact version you run, and run the validation commands below before you apply anything.

## Threat model

Ask what an attacker gets from each foothold, and put a control on each one.

| Foothold                                             | What it gives                                               | Control in this note                                   |
| ---------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------ |
| The local `admin` password or an old API token       | Full control of every Application and cluster               | SSO, local admin disabled, no long-lived tokens        |
| A developer in the Argo CD UI                        | Sync, edit or delete anything the RBAC allows               | Least-privilege RBAC, project roles                    |
| Push access to a deploy repository                   | Whatever the Applications pointing at it may deploy         | AppProject `sourceRepos`, destinations, resource lists |
| A repository or cluster credential read from Argo CD | Access to repositories or clusters of other teams           | Credentials scoped to one project                      |
| Push access to a directory an ApplicationSet scans   | A new Application, in the project the template names        | Reviewed generators, a fixed project in the template   |
| A deploy at the wrong time                           | A production change during a freeze or at 17:55 on a Friday | Sync windows                                           |

## Identity: SSO, and no local admin

Use SSO for every human. Argo CD can use the identity provider directly through OIDC, or through the bundled Dex. Use OIDC directly when your provider supports it, because it removes one component from the path; keep Dex when you need to bridge a provider that does not speak plain OIDC (the bundled Dex has connectors for several of them). Take the group claim from the provider, so access follows group membership and is removed in one place.

```yaml title="argocd/argocd-cm.yaml"
apiVersion: v1
kind: ConfigMap
metadata:
  name: argocd-cm
  namespace: argocd
  labels:
    app.kubernetes.io/name: argocd-cm
    app.kubernetes.io/part-of: argocd
data:
  url: https://argocd.platform.example.com # change: the HTTPS URL users open; must match the redirect URI registered at the IdP
  admin.enabled: "false" # disables the built-in local admin account
  oidc.config: |
    name: Company SSO
    issuer: https://idp.example.com # change: your OIDC issuer
    clientID: argocd # change: the client ID registered for Argo CD
    clientSecret: $oidc.company.clientSecret # read from the argocd-secret Secret, key oidc.company.clientSecret
    requestedScopes: ["openid", "profile", "email", "groups"]
```

Put the client secret in the `argocd-secret` Secret through your secret tooling ([[patterns/external-secrets-with-secret-manager]]), never in the ConfigMap or in Git. Do this in the right order so you cannot lock yourself out:

1. Configure SSO and sign in with it, while `admin` still works.
2. Confirm your SSO group maps to an admin role in `argocd-rbac-cm` (next section).
3. Only then set `admin.enabled: "false"`.

If you cannot disable the account yet, rotate its password with `argocd account update-password`, delete the `argocd-initial-admin-secret` Secret, and plan the removal. For machines (CI), do not use the local account and do not keep long-lived tokens. Prefer a project role with a policy limited to one project and one action (see "One AppProject per team"), and treat any generated token as a secret with an expiry. Whether tokens can carry an expiry, and how you rotate them, depends on your version; check the documentation for `argocd proj role create-token`.

## RBAC in argocd-rbac-cm

Argo CD evaluates a Casbin-style policy. Everyone who authenticates gets `policy.default`; set it to empty so a new SSO user can do nothing until a group grants it.

```yaml title="argocd/argocd-rbac-cm.yaml"
apiVersion: v1
kind: ConfigMap
metadata:
  name: argocd-rbac-cm
  namespace: argocd
  labels:
    app.kubernetes.io/name: argocd-rbac-cm
    app.kubernetes.io/part-of: argocd
data:
  policy.default: "" # an authenticated user with no matching group can do nothing
  scopes: "[groups]" # which token claim carries the group names
  policy.csv: |
    # Platform team: full control, including clusters, repositories and projects
    p, role:platform-admin, applications, *, */*, allow
    p, role:platform-admin, applicationsets, *, */*, allow
    p, role:platform-admin, clusters, *, *, allow
    p, role:platform-admin, repositories, *, *, allow
    p, role:platform-admin, projects, *, *, allow
    # change: the group name your IdP sends (no trailing comments on p and g lines: a trailing # becomes part of the last field)
    g, platform-team, role:platform-admin

    # Everyone in engineering: read-only on all applications, to see state and logs
    p, role:viewer, applications, get, */*, allow
    # change: your IdP group
    g, engineering, role:viewer
```

Rules that keep the policy reviewable:

- **Grant per project, not globally.** Application-level objects are addressed as `<project>/<application>`, so a team role such as `p, role:web-deployer, applications, sync, team-web/*, allow` can only act inside its own project. Put team roles in the AppProject (below) instead of growing `policy.csv`.
- **Separate `sync` from `override`, `update` and `delete`.** A deployer who can only trigger a sync of what Git already approved is the model from [[compliance/separation-of-duties-in-deployments]]. `override` (a sync with local parameter changes) and `delete` let a person deploy something Git does not say.
- **No wildcard on `*, */*, allow` except for the platform role**, and keep that group small and reviewed.
- **Keep the ConfigMap in Git** and change it by pull request, like any other control. The same repository should not be one that the controlled team can approve alone.

Validate the file before you apply it, offline. The `argocd` CLI can check syntax and evaluate a request against a policy file:

```bash
set -euo pipefail

# Syntax check of the policy
argocd admin settings rbac validate --policy-file argocd/policy.csv

# Does role:platform-admin get sync, and role:viewer not? (this tests the roles; the g lines that map groups to roles are checked in Verify, step 2)
argocd admin settings rbac can role:platform-admin sync 'applications' 'team-web/web' --policy-file argocd/policy.csv
argocd admin settings rbac can role:viewer sync 'applications' 'team-web/web' --policy-file argocd/policy.csv
```

The first should print `Yes` and the second `No`. The subcommand names and the extra flags (for example `--default-role`) vary by version; run `argocd admin settings rbac --help`. Keep `policy.csv` as a plain file in the repository and generate the ConfigMap from it, so you can test the exact text you ship.

## The ingress: TLS to a private address

The Argo CD API is a cluster-admin entry point ([[learn/gitops-with-argo-cd]] says never to expose it carelessly). In production:

- Put it on an **internal** address: an internal load balancer or an Ingress or Gateway that is reachable only from the corporate network or through an identity-aware proxy ([[patterns/cloudflare-access-service-tokens]] shows the proxy variant). Do not give it a public address because "it is behind SSO".
- Use TLS with a certificate from your CA ([[patterns/cert-manager-dns01-cloud-dns]]). Do not leave the self-signed certificate that the install creates and do not train people to click through the browser warning or to use `--insecure`.
- Treat `server.insecure` as a deliberate exception. The `argocd-cmd-params-cm` key `server.insecure: "true"` makes `argocd-server` serve plain HTTP, which the documentation describes for the case where a trusted ingress terminates TLS. It then means that traffic between the ingress and the Pod is unencrypted inside the cluster. Prefer to keep TLS on `argocd-server` and have the ingress re-encrypt to it (or pass TLS through), and set `server.insecure` only when you accept the in-cluster plain-text hop and have a [[patterns/kubernetes-network-policies]] rule that allows only the ingress controller to reach port 8080.

A certificate for the server itself can come from cert-manager into the Secret that `argocd-server` reads, `argocd-server-tls`:

```yaml title="argocd/certificate.yaml"
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: argocd-server
  namespace: argocd
spec:
  secretName: argocd-server-tls
  dnsNames:
    - argocd.platform.example.com # change: the host from argocd-cm url
  issuerRef:
    name: platform-ca # change: your ClusterIssuer
    kind: ClusterIssuer
```

How the GKE ingress or Gateway speaks HTTPS to the backend (the backend protocol setting) is controller-specific and not verified here; read the Argo CD ingress documentation and the GKE documentation for the controller you use.

## One AppProject per team

The `default` project allows everything. Create one project per team or per trust boundary and give nothing to `default`. The basic shape is in [[learn/gitops-with-argo-cd]]; for a production control plane add these:

```yaml title="argocd/appproject-team-web.yaml"
apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata:
  name: team-web
  namespace: argocd
spec:
  description: Web team production and staging workloads
  sourceRepos:
    - https://gitlab.example.com/web/deploy-manifests.git # change: only the repositories this team owns
  destinations:
    - server: https://kubernetes.default.svc
      namespace: web-prod
    - server: https://kubernetes.default.svc
      namespace: web-stage
  clusterResourceWhitelist: [] # no cluster-scoped resources: no ClusterRole, CRD, Namespace
  namespaceResourceWhitelist:
    - group: apps
      kind: Deployment
    - group: ""
      kind: Service
    - group: ""
      kind: ConfigMap
    - group: ""
      kind: ServiceAccount
    - group: networking.k8s.io
      kind: Ingress
    - group: autoscaling
      kind: HorizontalPodAutoscaler
    - group: policy
      kind: PodDisruptionBudget
  roles:
    - name: deployer
      description: Sync and read the team's applications, nothing else
      policies:
        - p, proj:team-web:deployer, applications, get, team-web/*, allow
        - p, proj:team-web:deployer, applications, sync, team-web/*, allow
      groups:
        - web-developers # change: the IdP group allowed to sync
```

Points that matter more than the syntax:

- **An allow-list, not a deny-list.** `namespaceResourceWhitelist` names what the team may deploy; anything else, including a `Role` or `RoleBinding` that would let a workload escalate, is refused. Start from the kinds the team's chart renders (`helm template` the chart and list the `kind:` values in the output) and add on request. Check the semantics of an empty list and of the black-list fields for your version; they are easy to get backwards.
- **Destinations are exact namespaces.** Avoid `namespace: "*"` and never allow the `argocd` namespace: a project that can deploy there can change Argo CD itself ([[learn/gitops-with-argo-cd]]). Same for the `kube-system` namespace.
- **No cluster-scoped resources for application teams.** Cluster resources (CRDs, namespaces, cluster roles) go through a platform project with its own review; see [[patterns/crd-lifecycle-with-helm-and-argocd]] for CRDs.
- **Project roles over global policy.** The `deployer` role above only exists inside `team-web`; that is the least-privilege shape for both people and CI.
- **The Git permissions are the real boundary.** `sourceRepos` limits where manifests may come from; who can merge there is decided in GitLab ([[standards/branching-and-merge-standard]]).

If you let teams create Applications in their own namespaces (`sourceNamespaces` in the project, with the matching Argo CD setting), review that feature on its own, because it moves the "who may create an Application" decision out of the `argocd` namespace. Not verified here.

## Sync windows for production

A sync window allows or denies syncs in a project on a schedule. Use it as a guard rail, not as a replacement for the change process ([[standards/change-freezes-and-maintenance-windows]] has the freeze example).

```yaml
# fragment of the team-web AppProject spec
syncWindows:
  - kind: allow
    schedule: "0 8 * * 1-4" # Monday to Thursday, 08:00
    duration: 8h
    timeZone: Europe/Kyiv # change: the time zone your on-call works in
    applications:
      - "*-prod"
    manualSync: false
  - kind: deny
    schedule: "0 0 * * 5" # Friday 00:00; with duration 48h the window covers Friday and Saturday
    duration: 48h
    timeZone: Europe/Kyiv
    applications:
      - "*-prod"
    manualSync: false
```

Behaviour to check in the documentation for your version, because a wrong assumption blocks a rollback:

- How `allow` and `deny` combine, and what happens to a sync outside every window. Typically a deny wins over an allow, and the presence of any allow window makes everything outside it denied.
- What `manualSync` means. If a deny window also blocks manual syncs, a rollback in the middle of an incident is blocked too. Decide on purpose, and write down the break-glass step (below).
- That a window affects the sync operation, not the detection of drift: the Application still shows `OutOfSync` during a deny window.

## Credentials scoped to one project

Argo CD holds credentials for repositories and clusters in Secrets in its namespace. Whoever can read those Secrets, or use them through a project that does not own them, has that access.

- **One repository credential per team, bound to the team's project.** A repository registered with a project (the `project` field of the repository Secret, or `argocd repo add --project team-web`) can only be used by that project. Use a read-only deploy token or deploy key with access to that one repository, never a personal token and never a group-wide token. Not verified: the exact Secret keys and labels (`argocd.argoproj.io/secret-type: repository`); check the declarative setup page.
- **Credential templates** (one credential for every repository under a URL prefix) are convenient and are wide. Use them only for a prefix that one team owns.
- **One cluster credential per cluster, bound to the right project.** Prefer a service account with a scoped ClusterRole over a cluster-admin kubeconfig when a team's Applications are limited. Argo CD's own in-cluster access is cluster-admin by default in the standard install; if you run one Argo CD per cluster you can scope it down, which is a larger design change (see [[patterns/gke-workload-identity]] for how GKE-side identities replace key files).
- **No credentials in Application manifests.** Argo CD can render a Helm chart that carries secrets into Git; keep secrets out through [[patterns/external-secrets-with-secret-manager]].
- **Protect the Secrets themselves.** Limit `get` and `list` on Secrets in the `argocd` namespace through Kubernetes RBAC, and enable audit logging for them ([[patterns/gcp-audit-logs-siem]]).

## ApplicationSets are code that creates Applications

An ApplicationSet generates Applications from a generator (a list, the cluster list, directories or files in Git, pull requests, an SCM provider). The controller creates those Applications with its own privileges, so a generator input that someone outside the platform team controls becomes a way to create an Application. Review them like you review RBAC.

```yaml title="argocd/applicationset-team-web.yaml"
apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata:
  name: team-web-services
  namespace: argocd
spec:
  generators:
    - git:
        repoURL: https://gitlab.example.com/web/deploy-manifests.git # change
        revision: main
        directories:
          - path: services/*
  template:
    metadata:
      name: "{{path.basename}}-prod"
    spec:
      project: team-web # fixed in the template, never taken from generator data
      source:
        repoURL: https://gitlab.example.com/web/deploy-manifests.git # change
        targetRevision: main
        path: "{{path}}"
      destination:
        server: https://kubernetes.default.svc
        namespace: web-prod # fixed: not derived from the directory name
      syncPolicy:
        syncOptions:
          - CreateNamespace=false
```

The review checklist:

1. **`project` is a literal.** If a generator value or a file in Git can choose the project, a contributor can choose `default` or a more privileged one. The same goes for `destination.namespace` and `destination.server`.
2. **The source of the generator is as protected as the policy.** A Git generator makes "push a directory" equal to "create an Application". The repository needs the same protected branch and approval rules as the manifests.
3. **Pull request and SCM provider generators read from untrusted contributions.** A pull request generator creates an Application per open pull request; do not point it at production, filter by label, and limit it to a preview project with a small namespace allow-list ([[patterns/gitlab-review-environments-on-gke]] covers the same idea for review environments).
4. **Who may create or edit ApplicationSets.** Restrict the `applicationsets` resource in RBAC to the platform team, or to one project's role. Not verified: whether your version scopes it per project.
5. **Deletion behaviour.** Removing a generator entry deletes the Application, and with a finalizer the resources too. Check the controller and Application sync policy (`preserveResourcesOnDeletion`) before a first production rollout.
6. **Controller flags.** The ApplicationSet controller has options that restrict which SCM provider URLs may be used and whether pull-request generators are allowed. The names are not verified; read the ApplicationSet security page for your version.

Run the same policy gate you use for manifests on the ApplicationSet files ([[patterns/conftest-policy-gate-for-manifests]]): a rule that fails on a templated `project`, on a `default` project and on a destination of `*`.

## Verify

1. **SSO works and admin is gone.** `argocd login argocd.platform.example.com --sso` succeeds; `argocd login ... --username admin` fails; `kubectl -n argocd get cm argocd-cm -o jsonpath='{.data.admin\.enabled}'` prints `false`.
2. **RBAC is what you wrote.** `argocd account can-i sync applications 'team-web/web'` is `yes` for a member of `web-developers` and `no` for a user who is only in `engineering`; `argocd account can-i delete applications 'team-web/web'` is `no` for both.
3. **The project boundary holds.** An Application in `team-web` with `destination.namespace: kube-system`, with a `ClusterRole` in its source, or with an unlisted repository shows an error such as "not permitted in project" in `argocd app get` and does not sync. Test each in a scratch Application.
4. **TLS is real.** `curl --fail --silent --show-error --head https://argocd.platform.example.com` succeeds with the system trust store and no `-k`; the certificate is the one cert-manager issued (`openssl s_client -connect argocd.platform.example.com:443 -servername argocd.platform.example.com </dev/null 2>/dev/null | openssl x509 -noout -issuer -enddate`).
5. **Sync windows.** `argocd proj windows list team-web` shows the windows, and `argocd app sync web-prod` during a deny window is refused with a message that names the window.
6. **ApplicationSet.** `kubectl -n argocd get applicationset team-web-services -o yaml` shows the generated Applications in `status`, all in project `team-web`; add a directory with a throwaway name on a branch and confirm that an Application appears only after the merge to `main`.

## Troubleshooting

- **Locked out after disabling `admin` or changing RBAC.** SSO works but the role maps to nothing. The group claim does not match: decode the ID token, check the claim name against `scopes` and the group value against `policy.csv`. Recover with `kubectl` (you hold cluster admin): revert the ConfigMap from Git, or set `admin.enabled: "true"` temporarily, and restart `argocd-server`. Every use of that path goes in the incident record.
- **"permission denied" for a CI token.** The project role lacks the action, or the token was created before the role changed. Compare `argocd proj role get team-web deployer` with what the job runs.
- **`ComparisonError` or "application repo ... is not permitted in project".** The repository is not in `sourceRepos`, or the credential is registered for a different project. Fix the project, not by adding `*`.
- **Sync stays `Pending` outside the expected time.** A sync window applies. `argocd proj windows list` and the project's `syncWindows` show which one.
- **An ApplicationSet creates nothing.** Look at the controller log (`kubectl -n argocd logs deploy/argocd-applicationset-controller`) and the `status.conditions` of the ApplicationSet; a template error or a generator that cannot read the repository appears there.

## Rollback

All of these controls are ConfigMaps and project manifests in Git, so a rollback is a revert of the pull request that changed them, followed by a sync of the Argo CD configuration (or `kubectl apply` of the reverted file when Argo CD no longer lets you in). Order matters when it goes wrong:

1. Sync windows blocking an urgent fix: remove or relax the window by a reviewed change, or use the break-glass path your change process defines; do not widen RBAC to get around it.
2. An RBAC change that removes access: revert `argocd-rbac-cm`, restart `argocd-server`.
3. SSO misconfiguration: set `admin.enabled: "true"` only for the duration of the repair, then disable it again and rotate the password.
4. A tightened project that stops an Application syncing: add the missing repository, namespace or resource kind through review. The Application keeps running; only syncs are refused.

## Pitfalls

- **Treating the UI as read-only.** If a role can `update` an Application, it can change its source or parameters in the UI. Git is no longer the source of truth, and `selfHeal` will not save you from a bad value that was set on purpose.
- **A project per environment but one per team missing.** Teams then share a project and see each other's repositories. Cut by trust boundary first, environment second.
- **Admin by group name that anyone can create.** If your IdP lets users create groups, a group name in `policy.csv` is a privilege anyone can claim. Restrict group creation, or map to groups the IdP team owns.
- **Config drift on the control plane itself.** Argo CD managing its own configuration is good only with the project that holds it restricted to the platform team.
- **Upgrading Argo CD without reading the release notes.** RBAC defaults and the behaviour of resource lists have changed between major versions; pin the version and test an upgrade in a non-production control plane first.

## Related

- [[learn/gitops-with-argo-cd]]: the basics of Applications, sync and AppProjects.
- [[compliance/separation-of-duties-in-deployments]]: who may approve and deploy, and how Argo CD enforces it.
- [[standards/change-freezes-and-maintenance-windows]]: the freeze that a sync window implements.
- [[adr/0001-gitops-with-argocd]]: why the platform uses Argo CD.
- [[adr/0062-helm-charts-rendered-by-argo-cd]]: how Helm charts are deployed through it.
- [[patterns/conftest-policy-gate-for-manifests]]: a CI gate for the manifests and ApplicationSets in Git.
- [[patterns/kubernetes-network-policies]]: restrict who can reach the Argo CD Pods.
