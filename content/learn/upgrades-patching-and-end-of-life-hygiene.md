---
title: "Career 10: Upgrades, patching and end-of-life hygiene"
description: Read a dependency update, check release notes and deprecations, upgrade and roll back a Helm release in a lab, and track end-of-life dates.
type: guide
tags:
  - learning
  - career
  - kubernetes
  - helm
  - supply-chain
  - reliability
created: 2026-12-02
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 3 h | You need: [[learn/helm-basics-and-capstone|Kubernetes 06: Helm basics and the stage capstone]] and [[learn/reading-official-docs-release-notes-and-source|Career 03: Reading official docs, release notes and source for the version you run]] | Lab: Lab B (kind cluster `lab`, context `kind-lab`) with Helm installed, from [[learn/lab-setup|Start 01: Set up your lab]]

Nobody is hired to upgrade things, and everybody is judged by what happens when nobody did. A library with a known vulnerability, a Kubernetes version that has stopped receiving fixes, a chart pinned to an API the next cluster release removes: each of these was a small job while it was routine and became an expensive one once it turned urgent. So think of patching as a habit of small, reviewed, reversible changes, not a project you schedule once a year.

The lesson covers four things. You will learn to read a version bump so you know what to check before you merge it, to look for deprecated Kubernetes API use before an upgrade trips over it, to upgrade and roll back a Helm release in the lab, and to keep a short register of end-of-life dates so none of them arrives as a surprise. Every version and date in the exercises is sample data for practice. For the real ones, go to the vendor's own pages.

## What you will learn

- Why patching is routine work, and what security fixes and support windows have to do with it.
- What a major, minor or patch bump promises under semantic versioning, and why you still read the release notes.
- How to read a dependency bot merge request: the diff, the release notes, the breaking-changes section and the lock file.
- How Kubernetes deprecates and removes APIs, and how to look for deprecated API use in a cluster.
- How to upgrade a Helm release, recognise a failed upgrade, and roll back to a known good revision.
- How to keep an end-of-life register and list what ends soon.

## Why patching is routine work

Two things force your hand, and neither cares what is in your sprint. The first is security fixes. When a vulnerability is published, the fix usually ships as a new patch or minor version, and every week you stay behind is a week you carry the exposure. The second is support windows. Most projects support only the latest few versions, and once yours drops out it gets no more fixes of any kind. The only way back is a bigger jump than you would have made by keeping up.

It is Monday after a bad on-call week, and a team of six (made up, but you may know them) is looking at a scan result. A scan flags a library two minor versions behind. The fix is a one-line bump that someone could have merged in March, between two other tasks. Now the release notes cover two versions of changes, and a test fails that nobody can pin on either one. Nothing about the library was hard. The distance made it hard.

That is the practical argument for small, frequent, boring upgrades. One step has a short list of changes and an easy rollback; five steps at once blur together, and when something breaks you cannot say which one did it. It is also the reasoning behind [[standards/dependency-update-policy]] and [[patterns/automated-dependency-updates]]: let a bot propose each small step, and let a person read it and decide.

## Semantic versioning, and its limits

Semantic Versioning 2.0.0 (see Sources) describes a version as `MAJOR.MINOR.PATCH`, and each part makes a promise. A patch bump, such as `1.4.2` to `1.4.3`, promises backwards-compatible bug fixes. A minor bump, `1.4.2` to `1.5.0`, promises new functionality that stays backwards compatible, so existing users should not need to change anything. A major bump, `1.4.2` to `2.0.0`, says the opposite: something you rely on may behave differently or be gone.

Treat that as a promise to check, not a fact. Plenty of projects do not keep it. Some bump the major version for marketing reasons, some ship breaking changes in a minor release, and some use dates or another scheme altogether. Kubernetes uses `1.MINOR.PATCH`, and its minor releases can remove deprecated APIs once the deprecation period is over, which is exactly why they need reading. So the version number tells you what to read first. It never tells you whether to read.

## Reading a dependency bot merge request

A bot opens a merge request titled something like "Update dependency example-lib to v2.3.5". The change is a few lines, and that is what makes it so easy to approve without looking. Here is what I would read, in this order.

Start with the bump itself: patch, minor or major, and from which version. A bump that skips several versions contains all of their changes. Then open the release notes or changelog between the two versions. Many bots paste a summary into the merge request, but it can be truncated, so go to the project's own release page and look for headings such as "Breaking changes", "Deprecations", "Upgrade notes" or "Migration". Career 03 ([[learn/reading-official-docs-release-notes-and-source|Reading official docs, release notes and source]]) covers how to read them for the version you actually run.

Next comes the lock file diff. The manifest may show one change while the lock file shows twenty, because transitive dependencies moved too, and a package you have never heard of, or a changed source URL, deserves a question. After that, ask what the pipeline actually proved. Green tests prove what the tests cover; if nothing exercises the feature the release notes mention, green proves nothing about it. Last, know how you will roll back. For an application dependency that is usually reverting the merge request, and for a deployed release it is the rollback command you will practise below.

Your team's rules for which updates merge automatically, which need a reviewer and how fast a security fix must land belong in a written policy, such as [[standards/dependency-update-policy]]. Do not invent them per merge request.

## Kubernetes API deprecations

Kubernetes changes its API in the open. A beta version is deprecated, a replacement is introduced, and after a period the old version stops being served. Manifests, Helm charts and operators that still send the old version fail after the upgrade that removes it, even though they worked the day before. It is the classic upgrade surprise, and it is almost always avoidable.

The Kubernetes Deprecated API Migration Guide (see Sources) lists, per release, which API versions were removed and what to use instead. Before upgrading a cluster to the next minor version, read the guide for that release and check your manifests, charts and installed tools against it.

The cluster can help too. The API server exposes a metric, `apiserver_requested_deprecated_apis`, which reports deprecated API versions that clients have requested; the deprecation guide describes it. A fresh lab cluster may well print nothing, and that is a fine result. On a long-lived cluster a row means some client still uses a version on its way out, and the labels tell you which resource and version. Finding that client is your next job: a chart, a script or an operator.

## End-of-life tracking with a small register

An end-of-life (EOL) date is the day a version stops receiving fixes. You will not remember dozens of them, so write them down. The register can be tiny: product, version, end-of-life date and owner, in a file, a spreadsheet or the wiki. What matters is that someone owns it, looks at it on a schedule, and opens a ticket for anything ending inside your planning window, say the next 90 days. A register nobody owns is just a list of dates that pass quietly.

[[management/end-of-life-tracking-platform-versions]] describes how a team runs this at platform scale. For the dates themselves, the vendor's page is the source of truth: for Kubernetes, the Releases page; for other products, their own support policy. The site endoflife.date collects dates for many products in one place and makes a convenient starting point, but it is a third party. Check any date that matters against the vendor before you plan around it, and note which source you used.

Remember what sits underneath your clusters too. In the lab, kind clusters are not upgraded in place; you recreate them with a new node image, and the kind documentation (see Sources) describes the images and how to choose one. That is a lab convention, not production advice. For managed clusters, see the runbooks in Senior reading.

## Upgrading and rolling back a Helm release

`helm upgrade` renders the chart with the new chart version or values, applies the result and records a new **revision** in the release history. `helm rollback` does not rewind anything: it creates a new revision whose content is a copy of an earlier one. History only ever grows, which is why `helm history` is the first command to run when an upgrade goes wrong.

Two flags matter for a safe upgrade. `--wait` makes Helm wait for the resources to become ready, and `--timeout` limits how long. Without them an upgrade can report success while the new Pods are still crashing, and your pipeline goes green on a broken release. Helm 3 and Helm 4 differ in some flags and messages around waiting and automatic rollback (see [[learn/helm-basics-and-capstone]] near its end), so run `helm version --short` and read `helm upgrade --help` for the version you have. The Sources link to the upgrade and rollback documentation.

## Hands-on exercises

Run these in Lab B. Exercises 1, 2, 3 and 6 write only to files under `~/career-lab/upgrades` or read from the cluster. Exercises 4 and 5 create one namespace, `upgrade-lab`, and exercise 7 removes it. Every `kubectl` and `helm` command names the lab context.

1. **Record the versions you run.** Start every upgrade with a written "before".

   ```bash
   mkdir -p ~/career-lab/upgrades
   {
     echo "== kubectl =="
     kubectl --context kind-lab version
     echo "== nodes =="
     kubectl --context kind-lab get nodes -o wide
     echo "== helm =="
     helm version --short
   } | tee ~/career-lab/upgrades/versions.txt
   ```

   The node listing includes internal addresses, so do not share `versions.txt` unredacted. Expected (illustrative; your versions and addresses will differ): a client and server version for Kubernetes, one node named `lab-control-plane` with a Kubernetes version and a node image or OS in the wide output, and one line for Helm such as `v3.x.y+gabcdef1`.
   If you see something else: `The connection to the server ... was refused` or `context "kind-lab" not found` means the lab cluster is not running or is named differently; go back to [[learn/lab-setup|Start 01: Set up your lab]] and do not continue until `kubectl config get-contexts` lists `kind-lab`. `helm: command not found` means Helm is not installed.

2. **Classify three sample bumps.** These are sample bumps, not real packages. Write them to a file and decide for each whether it is a patch, minor or major bump, and what you would read before merging.

   ```bash
   cat > ~/career-lab/upgrades/bumps.txt <<'EOF'
   example-lib      2.3.4 -> 2.3.5
   example-client   1.8.0 -> 1.9.0
   example-chart    3.2.1 -> 4.0.0
   EOF
   awk '{split($2, a, "."); split($4, b, "."); kind = (a[1] != b[1]) ? "major" : (a[2] != b[2]) ? "minor" : "patch"; print $1, kind}' ~/career-lab/upgrades/bumps.txt
   ```

   Expected:

   ```text
   example-lib patch
   example-client minor
   example-chart major
   ```

   What to read: for the patch, the release notes for fixes that mention your usage and the lock file diff. For the minor, the release notes for deprecations and new defaults, since minors may change behaviour you did not ask for. For the major, the migration guide and the breaking-changes list before anything else, and plan a test and a rollback.
   If you see something else: if every line says `patch`, the file has extra spaces or a different layout, so the fields moved; check that each line has exactly `name old -> new`.

3. **Look for deprecated API use.** Ask the API server whether any client has used a deprecated API version.

   ```bash
   kubectl --context kind-lab get --raw /metrics | grep apiserver_requested_deprecated_apis
   ```

   Expected: on a fresh lab cluster this may print nothing, and `grep` then exits with status 1, which is not an error here. If it prints lines, each one names a group, version and resource that was requested through a deprecated version, and a `removed_release` label naming the Kubernetes release that will stop serving it.
   If you see something else: a `Forbidden` message means your lab user cannot read `/metrics`; the kind admin context normally can. A line mentioning only `# HELP` or `# TYPE` means the metric is defined but no deprecated version was requested, which is the clean case. The metric is described in the deprecation guide; check it for the version you run.

4. **Install a chart.** First the guard, then a chart from `helm create`, installed into a namespace this lesson creates.

   ```bash
   [ "$(kubectl config current-context)" = kind-lab ] || echo "WARNING: current context is not kind-lab; every command below still pins --context kind-lab" >&2
   cd ~/career-lab/upgrades || echo "missing ~/career-lab/upgrades" >&2
   helm create demo
   helm --kube-context kind-lab upgrade --install demo ./demo -n upgrade-lab --create-namespace --wait --timeout 120s
   helm --kube-context kind-lab -n upgrade-lab history demo
   ```

   Expected: `helm create` prints `Creating demo`, the install ends with `STATUS: deployed` and `REVISION: 1`, and `history` shows one row with the status `deployed`.
   If you see something else: if the guard prints a `WARNING`, the commands still pin the kind-lab context; check `kubectl config get-contexts` shows `kind-lab`. A timeout usually means the cluster cannot pull the image; check with `kubectl --context kind-lab -n upgrade-lab get pods` and read the Pod events with `kubectl --context kind-lab -n upgrade-lab describe pod`. A `demo` directory that already exists from an earlier run makes `helm create` complain; remove only `~/career-lab/upgrades/demo` and retry.

5. **Break an upgrade on purpose, then roll back.** Ask for an image tag that does not exist, and wait for it with a short timeout.

   ```bash
   helm --kube-context kind-lab upgrade demo ./demo -n upgrade-lab --set image.tag=no-such-tag --wait --timeout 60s
   helm --kube-context kind-lab -n upgrade-lab history demo
   kubectl --context kind-lab -n upgrade-lab get pods
   ```

   Expected: the upgrade fails after about a minute with an error such as `UPGRADE FAILED: context deadline exceeded` (the wording differs between Helm versions). `history` now shows revision 1 still `deployed` and revision 2 `failed` (some Helm versions differ; trust `helm history`), and the new Pod is in `ErrImagePull` or `ImagePullBackOff` while the old Pod from revision 1 is still running.
   If you see something else: if the upgrade reports success, your `--set` was not applied; check the spelling of `image.tag`. Trust `helm history` for your version over this text.

   Now roll back to revision 1 and check.

   ```bash
   helm --kube-context kind-lab -n upgrade-lab rollback demo 1 --wait --timeout 120s
   helm --kube-context kind-lab -n upgrade-lab history demo
   kubectl --context kind-lab -n upgrade-lab rollout status deployment/demo --timeout=60s
   ```

   Expected: `Rollback was a success! Happy Helming!`, a third history row with the description `Rollback to 1` and status `deployed`, and `deployment "demo" successfully rolled out`. Revision 1 now shows `superseded`, and revision 2 stays in the history as `failed`.
   If you see something else: `release: not found` means the release name or namespace is wrong; check `helm --kube-context kind-lab list -A`. If the rollout does not finish, describe the Pods. Helm 3 and Helm 4 differ in some flags and messages here, so check `helm version --short` and the rollback documentation for yours.

6. **Build a sample end-of-life register.** The products and dates below are invented for practice: sample dates, not real. Never copy them into a real register. Fill a real one from the vendors' own pages.

   ```bash
   printf 'product\teol\towner\n' > ~/career-lab/upgrades/eol.tsv
   printf '%s\t%s\t%s\n' \
     "sample-platform-a 1.1" 2027-02-15 platform \
     "sample-database-b 4" 2027-06-30 data \
     "sample-runtime-c 8" 2027-03-31 apps \
     "sample-ingress-d 2" 2028-01-31 platform \
     "sample-os-e 12" 2026-12-31 infra >> ~/career-lab/upgrades/eol.tsv
   awk -F'\t' -v from=2027-01-01 -v to=2027-04-30 'NR > 1 && $2 >= from && $2 <= to' ~/career-lab/upgrades/eol.tsv | sort -t "$(printf '\t')" -k2,2
   ```

   Expected, for the sample data only (this command was run to confirm it):

   ```text
   sample-platform-a 1.1	2027-02-15	platform
   sample-runtime-c 8	2027-03-31	apps
   ```

   ISO dates (`YYYY-MM-DD`) compare correctly as plain text, which is why the register uses them. Change `from` and `to` to your own window. Note that `sample-os-e 12` ends before the window starts, which a real register should flag louder than anything else.
   If you see something else: no output means no sample row falls in your window, or the file has spaces instead of tabs; check with `cat -A ~/career-lab/upgrades/eol.tsv`, where tabs show as `^I`. Output that is not sorted by date means the sort separator is wrong.

7. **Clean up.** Remove only the release and the namespace this lesson created, then the local files if you wish.

   ```bash
   helm --kube-context kind-lab -n upgrade-lab uninstall demo
   kubectl --context kind-lab delete namespace upgrade-lab
   kubectl --context kind-lab get namespace upgrade-lab
   ```

   Expected: `release "demo" uninstalled`, `namespace "upgrade-lab" deleted`, and finally `Error from server (NotFound)`, which confirms it is gone. Keep `~/career-lab/upgrades` for the register and the notes.
   If you see something else: if the namespace stays in `Terminating` for more than a minute, list what remains with `kubectl --context kind-lab -n upgrade-lab get all` and wait; do not force-remove anything.

## Common mistakes

The first mistake is trusting the version number. Not every project follows semantic versioning, so a minor bump can break you; read the release notes whatever the number says. Its close cousin is merging a bot merge request on a green pipeline alone. Tests cover only what they cover, and the lock file can move far more than the manifest shows, so read the notes and the lock file diff as well.

Skipping several versions at once bites because the changes mix and a failure cannot be traced to one step, so upgrade in small steps or read every step's notes. In the same way, upgrading the cluster before checking deprecated APIs means charts and tools that use a removed API fail afterwards. Read the deprecation guide for the target release first.

An upgrade without `--wait` and a timeout lets the pipeline report success on a release that is still broken, so always wait, with a bound. Treating a rollback as a rewind is subtler: a rollback creates a new revision, and data changes made by the new version do not undo themselves. Know what the release changes outside Kubernetes before you lean on rollback.

On the register side, a third-party EOL date may be out of date or wrong for your distribution, so confirm it against the vendor and record the source. And a register nobody owns lets dates pass unnoticed, so name an owner and review the list on a schedule.

## Check your understanding

1. Give two reasons patching is routine work rather than an occasional project.
2. What does a major, minor and patch bump promise under semantic versioning, and why do you still read the release notes?
3. What do you read in a dependency bot merge request before approving it?
4. How can you check a cluster for use of deprecated Kubernetes APIs, and what does it mean if nothing is printed?
5. After a failed `helm upgrade`, what does `helm rollback demo 1` do to the history?
6. Why keep an end-of-life register, and why check endoflife.date against the vendor?

> [!question]- Answers
>
> 1. Security fixes arrive as new versions, so staying behind prolongs exposure; and support windows end, after which a version gets no fixes and the catch-up jump is larger.
> 2. Patch: compatible fixes. Minor: compatible new functionality. Major: incompatible changes. Not every project follows the scheme, and minors can change behaviour or deprecate things, so the notes are always worth reading.
> 3. The size of the bump, the release notes and breaking-changes section between the two versions, the lock file diff, what the pipeline actually tested, and how you would roll back.
> 4. Read the `apiserver_requested_deprecated_apis` metric and the Kubernetes deprecation guide. Nothing printed means no deprecated version has been requested on that cluster, which is common on a fresh lab cluster.
> 5. It adds a new revision that copies revision 1; the failed revision stays in the history, which only grows.
> 6. Dates are easy to forget and costly to miss, so someone should own a short list and review it. A third-party site can be stale or differ for your distribution, so confirm with the vendor and note the source.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/writing-a-safe-change-plan|Career 09: Writing a safe change plan for a production change]]. Next optional lesson: [[learn/learning-from-public-incident-reports|Career 11: Learning from public incident reports]].

Senior reading: [[management/end-of-life-tracking-platform-versions]] for running the register at platform scale, [[runbooks/gke-cluster-upgrade]] and [[patterns/gke-node-pool-upgrade-strategies]] for upgrading managed clusters and their node pools, [[runbooks/helm-release-rollback]] for rolling back a release in production, and [[standards/dependency-update-policy]] for the rules around automated updates. Back to [[learn/index|the learning path]].

## Sources

- Kubernetes, Deprecated API Migration Guide (https://kubernetes.io/docs/reference/using-api/deprecation-guide/): which API versions were removed in which release, and the deprecated-API metric.
- Kubernetes, Releases (https://kubernetes.io/releases/): the supported minor versions and their end-of-life dates. Check the live page; the dates change.
- Helm documentation, `helm upgrade` (https://helm.sh/docs/helm/helm_upgrade/) and `helm rollback` (https://helm.sh/docs/helm/helm_rollback/): flags, including `--wait` and `--timeout`, and how revisions behave. Check the page for the Helm version you run.
- Semantic Versioning 2.0.0 (https://semver.org/): what major, minor and patch versions promise.
- endoflife.date (https://endoflife.date/): end-of-life dates for many products in one place; a convenience, to be checked against the vendor.
- kind documentation (https://kind.sigs.k8s.io/): node images and recreating a cluster with a different image.

Not verified: the commands were not run against a live cluster for this page, apart from the `awk` and `sort` command in exercise 6, which was run on the sample data. The other outputs are illustrative, the versions and dates in the exercises are invented sample data, not real, and the links were not re-checked on 2026-12-02.
