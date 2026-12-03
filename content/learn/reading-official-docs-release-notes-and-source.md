---
title: "Career 03: Reading official docs, release notes and source for the version you run"
description: Find the right documentation for the exact version you run, read changelogs and deprecation guides, inspect schemas and charts, and record what you checked.
type: guide
tags:
  - learning
  - career
  - kubernetes
  - helm
  - terraform
created: 2026-12-02
modified: 2026-12-03
draft: false
---

> [!info] Level: junior-middle | Time: about 3 h | You need: [[learn/helm-basics-and-capstone|Kubernetes 06: Helm basics and the stage capstone]] and [[learn/terraform-basics-on-gcp|Delivery 04: Terraform basics with a first GCP project]] | Lab: Lab B (the kind cluster `lab`) from [[learn/lab-setup|Start 01: Set up your lab]]; Terraform or OpenTofu installed

Almost every lesson in this path says "check the docs for your version". This lesson teaches how. A command that works in a blog post may have a different flag, default or name in the version you run, and a field that exists today may be deprecated or gone next year. The skill is to start from the version you run, find the documentation that matches it, read what changed, read the schema the tool itself prints and, when the docs are silent, read the source for the matching tag.

## What you will learn

- How to read the exact versions of `kubectl`, the cluster, Helm and Terraform you use.
- How to find the documentation page for that version and rank sources by trust.
- How to read release notes, changelogs and deprecation guides for breaking changes first.
- How to read the schema with `kubectl explain`, `helm show` and `terraform providers` instead of guessing.
- When and how to read source code, and how far to trust it.
- How to record what you checked, so the next reader knows what was verified.

## Start from the version you run

Documentation is only correct for a version, so before you search, print what you have.

```bash
kubectl version
helm version
terraform version
kubectl get nodes -o wide
```

```text
Client Version: <version>
Server Version: <version>
version.BuildInfo{Version:"<version>", ...}
Terraform v<version>
NAME                STATUS   ROLES           AGE   VERSION     ...
lab-control-plane   Ready    control-plane   1d    <version>   ...
```

The output is illustrative and shows `<version>` where your machine prints a real number. On kind, the `VERSION` column of `kubectl get nodes -o wide` is the kubelet version of each node, which comes from the node image of your kind release. The client and the server can differ, and the server is the one whose API you are calling, so it is the one that decides what is true. Copy these lines into your learning log (see [[learn/study-system-retrieval-and-deliberate-practice|Career 02]]).

## Find the page for that version

The first search result has a tidy answer, so the field goes into the manifest, and the cluster answers `unknown field`. (A made-up scene, but a familiar one.) The page was right; it was just describing a newer release than the one the cluster runs. Most of the pain in this area is that mismatch, and it is avoidable.

Kubernetes keeps versioned documentation for recent releases. The documentation site has a version selector, and a list of supported documentation versions is linked in Sources. The default page shows the latest release, which may be newer than your cluster. Terraform providers do the same on the registry, with a version selector for each provider, so the argument you see on the default page may not exist in the provider version your lock file pins. GKE publishes release notes that say what changed in which release channel and version, so check the page for the channel and version you run.

When you have several sources, rank them. Vendor documentation for your version comes first, then the project's own release notes and issue tracker, then conference talks and blog posts, then forum answers. A forum answer can point you the right way, but check it against the first two before you act on it. Look for a last-updated date or a version banner as well. An old page for a tool that changes quickly is a reason to check, not a reason to throw it away.

## Release notes, changelogs and deprecation guides

When you plan an upgrade, read the breaking changes, deprecated and removed sections first, because they tell you what will stop working. Then read the known issues and upgrade notes, which are often separate from the feature list. New features come last: they rarely block an upgrade, and they are the part everyone reads anyway.

For Kubernetes, the Deprecated API Migration Guide lists API versions that are removed in a release and what to use instead. Many changelogs follow Keep a Changelog, which groups entries under headings such as Added, Changed, Deprecated, Removed, Fixed and Security.

Semantic Versioning gives version numbers a meaning: a major number for incompatible changes, a minor number for backward-compatible features and a patch number for backward-compatible fixes. It is a promise made by the maintainers, not a law. Not every project follows it, some follow it loosely, and some use their own scheme, so read the project's own policy. In particular, a minor release can still deprecate things or change a default, and that is the sort of change that bites on a Friday.

For how this team tracks end of life and updates, see [[management/end-of-life-tracking-platform-versions]] and [[standards/dependency-update-policy]].

## Read the schema instead of guessing

The tools can describe themselves, and the description matches the version you run.

```bash
kubectl explain deployment.spec.strategy
kubectl explain deployment.spec.strategy.rollingUpdate
kubectl explain deployment --recursive
kubectl api-resources
kubectl get crd
```

`kubectl explain` prints the field's type and description from the API server, `--recursive` prints the tree of fields, and `kubectl api-resources` lists the kinds your cluster serves with their API group. `kubectl get crd` lists custom resource definitions, and `kubectl explain` also works on a custom kind that a CRD defines, for example `kubectl explain <kind>.spec`, where `<kind>` is a name from the `get crd` output.

For Helm charts:

```bash
helm show chart <chart>
helm show values <chart>
helm show readme <chart>
```

Here `<chart>` is a chart directory, an archive, a `repo/name` or an `oci://` reference. If the chart ships a `values.schema.json`, it states which values are accepted and their types; see [[learn/helm-chart-authoring-schema-dependencies-and-tests]]. For Terraform, `terraform providers` prints the providers and version constraints your configuration needs, and the provider's registry page for that version documents each resource's arguments.

## Read the source when the docs are silent

Sometimes the documentation does not say what a flag does, what a default is or what happens at the edge. Then you read the code, and you read it with some care. Find the tag that matches your version rather than the default branch, because the default branch is the future. Search for the flag name, field name or error text. The test that covers it is often the best part, since it shows the intended behaviour with an example. Then read the default in code and where the value is validated.

Whatever you learn is true only for that tag, so write the tag down. Source tells you what the code does, not what the maintainers promise to keep doing. If the behaviour matters to you, ask in the project's issue tracker, or ask for the documentation to be fixed.

## Exam guides and candidate handbooks

If you plan a certification, read the current official exam guide or candidate handbook before you study. It lists the domains, the format and the version of the product the exam covers, and these change. The study plan and what certifications do and do not prove are in [[learn/becoming-a-middle-devops-engineer#Certifications|Career 01 certifications]]. This lesson gives no exam details, because they change.

## Record what you checked

When you verify a claim, record it so the next person (including you) does not repeat the work or trust it blindly. A version-check record has five parts: the claim, the source URL, the version it applies to, the date you checked and the result.

```text title="~/lab-notes/version-checks.md"
| claim                                   | source                              | version     | date checked | result    |
| --------------------------------------- | ----------------------------------- | ----------- | ------------ | --------- |
| maxSurge default is shown by explain    | kubectl explain on the lab cluster  | <version>   | 2026-12-02   | confirmed |
```

This mirrors the "Not verified" habit used on this site: say what you checked and what you did not. The levels of checking the site uses are described in [[standards/writing-notes#Evidence levels]].

## Hands-on exercises

Run these in Lab B. Output is illustrative.

1. **Print the versions into your log.**

   ```bash
   mkdir -p ~/lab-notes
   { date +%F; kubectl version; helm version; terraform version; } >> ~/lab-notes/version-checks.txt
   tail -n 20 ~/lab-notes/version-checks.txt
   ```

   Expected: today's date, then the kubectl client and server versions, the Helm build info and the Terraform version.
   If you see something else: a connection error on the `Server Version` line means the kind cluster is not running; check `kind get clusters` and `kubectl config current-context` (it should be `kind-lab`). If `terraform` is not found, install Terraform or OpenTofu and use `tofu version` instead.

2. **Read a default from the schema, not from memory.**

   ```bash
   kubectl explain deployment.spec.strategy.rollingUpdate
   ```

   Expected: a description of `maxSurge` and `maxUnavailable`, with their types and the default each states. Write the default you read for `maxSurge` in your log.
   If you see something else: if `explain` prints an error about the resource, check the spelling and the field path. If the description gives no default, say so in the log and check the Kubernetes documentation page for your version.

3. **List the API kinds in one group.**

   ```bash
   kubectl api-resources --api-group=apps
   ```

   Expected: a table with `controllerrevisions`, `daemonsets`, `deployments`, `replicasets` and `statefulsets`, each with its `apps/v1` API version and kind.
   If you see something else: an empty table means the group name is wrong; run `kubectl api-resources` without the flag and read the `APIVERSION` column.

4. **Show the values of the chart from Kubernetes 06.** Kubernetes 06 builds a local chart in `~/lab/helm/web` and does not use a public one, so use that chart.

   ```bash
   helm show values ~/lab/helm/web | head -20
   ```

   Expected: the chart's `values.yaml`. Pick one value, such as `replicaCount`, and write its default in the log.
   If you see something else: `Error: ... no such file or directory` means the chart is not at that path; list `~/lab/helm` and use the directory you made. If you want a public chart, check its page for the repository and chart name first and use the exact names it gives.

5. **Check your manifests against the deprecation guide.** Open the Kubernetes Deprecated API Migration Guide (see Sources) and read the list for the release you run and the next one. Then search your lab manifests:

   ```bash
   grep -rh "apiVersion:" ~/lab --include='*.yaml' --include='*.yml' | sort | uniq -c
   ```

   Expected: one line per distinct `apiVersion` with a count, such as `2 apiVersion: apps/v1`. Compare each with the guide.
   If you see something else: no output means there are no manifests under `~/lab`; search where you keep them. Helm templates contain `{{ }}` and may show up as partial matches, which is fine for this check.

6. **Write a three-row version-check record.** In `~/lab-notes/version-checks.md`, add three rows for claims you checked in exercises 2 to 5, each with the claim, source, version, date and result.
   Expected: three complete rows, each with a source you could open again.
   If you see something else: a row without a version or a date is not a record yet; go back and add them.

## Common mistakes

- Reading the latest docs for an older cluster. The page describes fields your API server may not have. Pick the documentation version that matches the server version.
- Trusting a blog post over the vendor. It may describe another version or simply be wrong. Use it for leads, then confirm in the vendor documentation or with `explain`.
- Reading only the feature list in release notes. The breaking changes live in other sections, so read breaking, deprecated and removed first.
- Assuming SemVer protects you. Not every project follows it, and minor releases can still change defaults. Read the project's version policy and the upgrade notes.
- Reading the main branch for source. The code may have changed since your tag, so check out the tag for your version before you read.
- Not writing down what you checked. The next reader repeats the work or trusts a claim nobody verified. Keep the five-part version-check record.

## Check your understanding

1. Which command shows the kubelet version on a kind node?
2. Why use `kubectl explain` instead of searching the web for a field name?
3. In release notes, which sections do you read first before an upgrade, and why?
4. What does Semantic Versioning promise for a minor release, and what are its limits?
5. When you read source to answer a question, which version do you read and what do you do with the answer?
6. What five parts does a version-check record have?

> [!question]- Answers
>
> 1. `kubectl get nodes -o wide`: the `VERSION` column is the kubelet version of each node.
> 2. It prints the field description from the API server you are talking to, so it matches your version, whereas web results may describe another one.
> 3. The breaking changes, deprecated and removed sections, because they list what stops working and what you must change before the upgrade.
> 4. A minor release should add backward-compatible functionality. The limits: it is a promise, not every project follows it, and a minor release may still deprecate features or change defaults, so read the project's own policy.
> 5. The tag that matches your version. Treat the answer as true for that tag only, write the tag down, and check the documentation or ask the maintainers if the behaviour matters.
> 6. The claim, the source URL, the version it applies to, the date checked and the result.

## Next steps

This is an optional Going deeper lesson of Stage 11. Next optional lesson: [[learn/writing-runbooks-and-technical-docs|Career 04: Writing runbooks and technical docs a stranger can follow]]. Previous optional lesson: [[learn/study-system-retrieval-and-deliberate-practice|Career 02: A study system that sticks]].

Senior reading: [[management/end-of-life-tracking-platform-versions]] for tracking versions and support windows, [[standards/dependency-update-policy]] for how updates are decided, [[management/technology-radar-for-platform-tooling]] for how tools are adopted and retired. Back to [[learn/index|the learning path]].

## Sources

- Kubernetes documentation versions (https://kubernetes.io/docs/home/supported-doc-versions/): which versions of the documentation are published.
- Kubernetes Deprecated API Migration Guide (https://kubernetes.io/docs/reference/using-api/deprecation-guide/): API versions removed per release and their replacements.
- `kubectl explain` reference (https://kubernetes.io/docs/reference/kubectl/generated/kubectl_explain/).
- Helm `helm show` documentation (https://helm.sh/docs/helm/helm_show/).
- Terraform `terraform providers` command (https://developer.hashicorp.com/terraform/cli/commands/providers).
- GKE release notes (https://cloud.google.com/kubernetes-engine/docs/release-notes).
- Semantic Versioning 2.0.0 (https://semver.org/spec/v2.0.0.html).
- Keep a Changelog 1.1.0 (https://keepachangelog.com/en/1.1.0/).

Not verified: commands were not run for this page; outputs are illustrative; check each page for your version.
