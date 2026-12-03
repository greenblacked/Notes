---
title: "Career 11: Learning from public incident reports"
description: Read public incident reports and postmortems, extract the trigger and contributing factors, map them to your own stack and turn one into a lab drill.
type: guide
tags:
  - learning
  - career
  - incident-management
  - reliability
  - kubernetes
created: 2026-12-02
modified: 2026-12-03
draft: false
---

> [!info] Level: junior-middle | Time: about 2.5 h | You need: [[learn/on-call-incidents-and-postmortems|Incidents 02: Your first on-call shift, incidents and blameless postmortems]] | Lab: Lab A shell and Lab B (kind cluster `lab`, context `kind-lab`) from [[learn/lab-setup|Start 01: Set up your lab]]

Every outage you have not lived through is a free lesson, if someone published it. Cloud providers, vendors and engineering teams write public incident reports, and reading them well is one of the cheapest ways to widen your sense of how systems fail. Most people skim them for the drama. The skill is to read like a reviewer: find the trigger, find the factors that let it spread, and ask whether your own system has the same shape.

This lesson gives you a reading method and a template, practises them on a short invented report about a fictional service, and then turns one failure pattern into a drill on your lab cluster. It deliberately does not retell any real company's incident. You choose a public report yourself, read the original and note what you find in your own words. Details of real incidents are easy to misremember, and a lesson built on a half-remembered story teaches the wrong thing.

## What you will learn

- Where public incident reports live and what their limits are.
- A reading method: timeline, trigger, contributing factors, detection, mitigation, what made it worse, what changed afterwards.
- How to keep facts apart from your own interpretation.
- How to map a factor to your own stack in a table.
- How to turn a factor into a lab drill, a checklist item or an alert idea.

## Where public reports live

They turn up in a few places. Cloud provider status history pages list past incidents with a summary, and often a longer report for the big ones; Google Cloud Service Health is one example (see Sources). Software-as-a-service vendors publish post-incident reviews for their customers after a serious outage. Engineering blogs sometimes carry a longer, more candid account of what broke and what the team learned. And some people keep curated lists of links to public postmortems, sorted by theme; Dan Luu's collection on GitHub is one (see Sources).

### Their limits

A public report is not the internal postmortem, and it helps to remember why. It is written for customers, so it explains impact and offers reassurance as much as cause. It is partial: internal discussion, graphs and the full timeline are usually left out. It may have been through lawyers, which can soften or remove detail, and it is the organisation's own account, so the contributing factors that are embarrassing are the ones most likely to be missing. Reports are also sometimes corrected or extended later, so note the date you read it.

Treat a report as evidence that this kind of failure can happen, not as the complete truth about what did happen.

## A reading method

Read the report once for the story, then a second time with a pen. The structure here matches [[standards/blameless-postmortems]]: contributing factors, not one root cause and not a person to blame.

On the second pass, start with the timeline: what happened, in order, with times if given, marking the start of impact, detection, mitigation and recovery. Then find the trigger, the event that started it, whether a change, a load spike, an expired certificate or a hardware fault. The trigger is the last thing that happened, not the whole explanation. The explanation lives in the contributing factors, the conditions that let the trigger do damage: missing validation, a shared dependency, no staged rollout, a missing alert, an untested recovery path. There is almost always more than one.

Then ask how they found out (monitoring, customers, an engineer noticing) and how long after the impact began. Ask what stopped the damage and whether it was quick to do: a rollback, a failover, a disabled feature. Look for whatever made things worse, anything that lengthened or widened the incident, such as tools that depended on the broken system, unclear ownership or a slow rollback. Finally, read what the report says changed afterwards. Note those follow-ups as claims, because a report cannot show they were completed.

### Facts versus your interpretation

Write what the report says in one column and what you infer in another. "The change reached all regions within minutes" is a fact if the report says so. "They had no staged rollout" is your interpretation unless the report says it. Keeping the two apart stops you from learning a confident story the source never told. When you are unsure, write "report does not say".

## Mapping to your own stack

The value is in the mapping. In a made-up team of six reading a report together, someone says "we do not use that", and the meeting moves on. Ten minutes later somebody notices that their own Deployments take configuration from ConfigMaps in just the same way. The discussion only found that out because the question had been put in writing. So for each contributing factor, ask three things and keep the answers in a table:

| Factor                                             | Do we have the same dependency?                    | How would we detect it?                          | What would we do?                            |
| -------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------ | -------------------------------------------- |
| A config value rolled out everywhere at once       | Yes, our Deployments take config from ConfigMaps   | Pod status and events, a failing readiness probe | Roll back the Deployment, then fix the value |
| A health check passed while the service was broken | Maybe, our probe only checks that the port is open | A synthetic request that checks real behaviour   | Make the probe test something meaningful     |

"No" and "I do not know" are both useful answers. "I do not know" is a finding in its own right: write it down and, if it matters, use [[learn/troubleshooting-method]] to work out how you would find out. For the incident side of the work, [[learn/on-call-incidents-and-postmortems|Incidents 02]] covers what to do when it is your system.

## From a factor to a drill or a checklist item

A factor you only read about fades within a week, so turn it into something you can repeat or check. That might be a lab drill, where you reproduce the failure shape on a small scale and practise recovering; this lesson does one. It might be a checklist item, a line in a change checklist or review template such as "does this change roll out in stages, and what stops it halfway?" Or it might be an alert or test idea: a signal that would have caught it, or a test that would have failed first. Keep these small. One drill and one checklist item from a report is a good outcome.

## A copy-paste extraction template

Use this for every report you read. Save it in a file and copy it per report.

```markdown
# Report: <title, as published>

- Source: <URL>
- Date read: <YYYY-MM-DD>
- Published or last updated: <date shown on the page, or "not shown">

## Timeline (as reported)

- <time or order>: <what happened>

## Trigger

- Fact: <what the report says started it>

## Contributing factors

| Factor | Fact or interpretation | Evidence in the report |
| ------ | ---------------------- | ---------------------- |
|        |                        |                        |

## Detection

- <how it was found, and how long after the impact began, if stated>

## Mitigation

- <what stopped the damage>

## What made it worse

- <anything that lengthened or widened it>

## What changed afterwards (claims, not verified)

- <promised follow-ups>

## Mapping to our stack

| Factor | Same dependency here? | How we would detect it | What we would do |
| ------ | --------------------- | ---------------------- | ---------------- |
|        |                       |                        |                  |

## One drill, one checklist item, one alert or test idea

- Drill:
- Checklist item:
- Alert or test idea:
```

## Hands-on exercises

Work in `~/career-lab/incidents`. Exercises 1 to 3 and 5 are plain files in Lab A. Exercise 4 uses the lab cluster (Lab B).

1. **Choose a report and log it.** Pick one public report from a source in Sources. Choose something about a change, a configuration or a rollout, since that matches the drill below. Save its URL and the date you read it.

   ```bash
   mkdir -p ~/career-lab/incidents
   cd ~/career-lab/incidents || echo "missing ~/career-lab/incidents" >&2
   [ -f reading-log.md ] || printf '%s\t%s\t%s\n' "date read" "url" "why I chose it" > reading-log.md
   printf '%s\t%s\t%s\n' "$(date +%F)" "<paste the URL here>" "<one line>" >> reading-log.md
   cat reading-log.md
   ```

   Replace the two angle-bracket values with your real URL and reason before you move on. There is no expected content beyond the file itself.
   Expected: a header line and one row with today's date.
   If you see something else: if `cat` shows nothing, check that you are in `~/career-lab/incidents` and that the directory is writable.

2. **Fill the template for your report.** Copy the template from the previous section into `report-1.md` and fill it in from the original page, not from memory or from a summary written by someone else.

   ```bash
   cd ~/career-lab/incidents || echo "missing ~/career-lab/incidents" >&2
   ls -l report-1.md
   grep -c '^## ' report-1.md
   ```

   Expected: the file is listed, and the count is `9`, one for each second-level heading in the template.
   If you see something else: a lower number means a section was dropped; compare with the template. Where the report does not say, write "report does not say" rather than guessing.

3. **Extract the factors from an invented sample report.** The text below is invented, about a fictional service called "Postcard". It is not a real incident. Save it, read it, then fill the template for it in `report-sample.md`.

   ```bash
   cd ~/career-lab/incidents || echo "missing ~/career-lab/incidents" >&2
   cat > sample-report.txt <<'EOF'
   Postcard (fictional) - post-incident report, invented for practice

   Summary: Postcard's web tier returned errors to most users for 38 minutes.

   What happened: An engineer changed the value of a setting in a shared
   configuration store. The new value was not valid for the web tier. The
   change was applied to all replicas at once. The readiness probe only
   checks that the process listens on its port, so the replicas were
   reported ready while returning errors. The first alert fired when
   customers began contacting support. The change was reverted by an
   engineer who was paged, and replicas recovered within minutes.

   What we are changing: configuration changes will be applied to a small
   share of replicas first. The readiness probe will exercise a real
   request. Configuration values will be validated before they are saved.
   EOF
   wc -l sample-report.txt
   ```

   Expected: a line count of `15` and the file name.
   If you see something else: a different count means the text was altered when you pasted it; the exact count is not important, but the text should contain all three paragraphs.

   Now extract the factors. A reasonable extraction is:

   - Trigger: a configuration value changed in a shared store.
   - Contributing factors: no validation of the value before saving (an interpretation: the report only promises validation); applied to all replicas at once; a readiness probe that checked only that the port was open; detection by customers, not by an alert.
   - Mitigation: revert the change.
   - What made it worse: the probe kept reporting healthy replicas as ready, so nothing took them out of service.

   Expected: your `report-sample.md` names at least the trigger and the four contributing factors above, and marks "detected by customers" and "applied to all replicas at once" as facts because the report says so. "No validation existed anywhere in the pipeline" is partly an interpretation: the report says values will be validated before they are saved, which implies they were not, but does not say so directly. Mark it as an interpretation.
   If you see something else: if you listed one root cause such as "bad config value", split it: the value was the trigger, and the other factors are why it spread and why it lasted. If you named the engineer as the cause, rewrite it around the missing safeguards.

4. **Drill on the lab cluster: a bad change reaching every replica.** This reproduces the shape of the sample report on a small scale. Everything runs in one namespace that this lesson creates, and cleanup in the last exercise deletes only that namespace. Start with the guard.

   ```bash
   [ "$(kubectl config current-context)" = kind-lab ] || echo "WARNING: current context is not kind-lab; every command below still pins --context kind-lab" >&2
   kubectl config current-context
   kubectl --context kind-lab create namespace incident-drill
   kubectl --context kind-lab -n incident-drill create configmap app-config --from-literal=GREETING=hello
   ```

   Expected: `kind-lab`, then `namespace/incident-drill created` and `configmap/app-config created`.
   If you see something else: a different context means your shell points at another cluster. The guard only warns; every command below pins `--context kind-lab`, so none of them touches it. Check `kubectl config get-contexts` shows `kind-lab`, and do not continue until it does. `AlreadyExists` means a previous attempt left the namespace; delete it with the cleanup command in exercise 6 and start again.

   Create a Deployment of three replicas that reads `GREETING` from the ConfigMap.

   ```bash
   cat <<'EOF' | kubectl --context kind-lab -n incident-drill apply -f -
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: web
   spec:
     replicas: 3
     selector:
       matchLabels:
         app: web
     template:
       metadata:
         labels:
           app: web
       spec:
         containers:
           - name: web
             image: nginxinc/nginx-unprivileged:1.27-alpine
             ports:
               - containerPort: 8080
             env:
               - name: GREETING
                 valueFrom:
                   configMapKeyRef:
                     name: app-config
                     key: GREETING
             readinessProbe:
               httpGet:
                 path: /
                 port: 8080
               periodSeconds: 5
   EOF
   kubectl --context kind-lab -n incident-drill rollout status deployment/web --timeout=120s
   kubectl --context kind-lab -n incident-drill get pods
   ```

   Expected (illustrative): `deployment "web" successfully rolled out`, then three Pods that are `1/1 Running`. Names and ages differ.
   If you see something else: `ImagePullBackOff` means the cluster cannot pull the image; check your network, or pick another existing tag of the same image. `CreateContainerConfigError` at this stage means the ConfigMap or its key is missing; re-run the `create configmap` command.

   Now make the bad change. Point the Deployment at a key that does not exist, the same shape as "a value that is not valid, applied everywhere".

   ```bash
   kubectl --context kind-lab -n incident-drill patch deployment web --type=json \
     -p='[{"op":"replace","path":"/spec/template/spec/containers/0/env/0/valueFrom/configMapKeyRef/key","value":"NO_SUCH_KEY"}]'
   kubectl --context kind-lab -n incident-drill get pods
   kubectl --context kind-lab -n incident-drill get events --sort-by=.lastTimestamp
   ```

   The patch changes `key: GREETING` to `key: NO_SUCH_KEY` in the Deployment's `configMapKeyRef`, so the new Pod cannot find its value.

   Expected (illustrative): a new Pod is created and stuck, while the old Pods keep serving.

   ```text
   NAME                   READY   STATUS                       RESTARTS   AGE
   web-6c9d8f7b5d-4xk2p   1/1     Running                      0          3m
   web-6c9d8f7b5d-9hq7w   1/1     Running                      0          3m
   web-6c9d8f7b5d-m5tzn   1/1     Running                      0          3m
   web-7f4b9d6c88-jv2lr   0/1     CreateContainerConfigError   0          15s
   ```

   The events list should include a warning that the key cannot be found in the ConfigMap. The exact wording varies by Kubernetes version.
   If you see something else: if every Pod was replaced and is failing, the rolling update was configured more aggressively than the default; read the Deployment's strategy with `kubectl --context kind-lab -n incident-drill get deployment web -o jsonpath='{.spec.strategy}'`. If the Pods are all `Running`, your change did not apply; check the output of the patch command for an error.

   Why only one new Pod is stuck: a Deployment's rolling update replaces Pods gradually, limited by `maxUnavailable` and `maxSurge` (see Sources). With the defaults of 25 percent for both, three replicas lets the controller start one new Pod and keep the others until the new one is ready. The new Pod never becomes ready, so the rollout stalls and the old Pods keep serving. That is the safeguard that was missing in the sample report. A readiness probe is the other half: a Pod that fails to start never counts as ready, and a probe that tests real behaviour keeps a Pod that starts but misbehaves out of service. A probe that only checks that the port is open would not have caught a bad value that the server accepted but mishandled, which is exactly the weakness in the sample.

   Confirm the stall and recover with a rollback:

   ```bash
   kubectl --context kind-lab -n incident-drill rollout status deployment/web --timeout=20s
   kubectl --context kind-lab -n incident-drill rollout undo deployment/web
   kubectl --context kind-lab -n incident-drill rollout status deployment/web --timeout=120s
   kubectl --context kind-lab -n incident-drill get pods
   ```

   Expected (illustrative): the first status command times out with an error that the wait timed out and exits non-zero; after the undo, `deployment "web" successfully rolled out`, and three Pods are `1/1 Running`.
   If you see something else: `nothing to roll back to` means the Deployment has one revision; list revisions with `kubectl --context kind-lab -n incident-drill rollout history deployment/web`. If the status command says `successfully rolled out` before the undo, the bad change never took effect; repeat the patch.

5. **Write an action: one checklist item and one alert or test idea.** From the drill and from your own report, write one of each into `actions.md`.

   ```bash
   cd ~/career-lab/incidents || echo "missing ~/career-lab/incidents" >&2
   cat > actions.md <<'EOF'
   Checklist item: Before applying a configuration change, name how it is rolled out in stages and what stops it halfway.
   Alert or test idea: Alert when a Deployment has had unavailable replicas for more than N minutes during a rollout (choose N from how long your rollouts normally take).
   EOF
   wc -l actions.md
   ```

   Expected: `2 actions.md`.
   If you see something else: a different count means a line was joined or split. Write your own wording and make each action specific to your stack, so someone else could do it without asking you what you meant.

6. **Clean up.** This deletes only the namespace this lesson created, and everything inside it.

   ```bash
   kubectl --context kind-lab delete namespace incident-drill
   ```

   Expected: `namespace "incident-drill" deleted`.
   If you see something else: `NotFound` means it is already gone, which is fine. Do not delete any other namespace.

## Common mistakes

The most common mistake is treating a public report as the full story. It is partial and written for customers, so record what it says, mark gaps as "report does not say", and make no claims about what the organisation did not publish. A related habit is hunting for one root cause, which hides the factors you can actually fix; separate the trigger from the contributing factors. Blaming a person stops the learning, and the person is rarely the only gap, so ask which safeguard was missing.

Mixing fact and interpretation teaches you a story the source never told, so keep two columns. Learning from a summary of a summary piles up errors and embellishments; read the original and note the date. Stopping at "interesting" changes nothing, so always produce one drill, checklist item or alert idea. And running drills outside the lab turns a drill into an incident: warn on the context, pin it in every command and use only the namespace the lesson creates.

## Check your understanding

1. Name three places public incident reports are published, and one limit they all share.
2. Why is "contributing factors" better than "root cause"?
3. How do you tell a fact from your interpretation when reading a report?
4. What three questions do you ask when mapping a factor to your own stack?
5. In the drill, why did the old Pods keep serving during the bad rollout?
6. Why might a readiness probe that checks only the open port miss a bad configuration value?

> [!question]- Answers
>
> 1. Cloud provider status history pages, vendor post-incident reviews, engineering blogs and curated collections. They are written for customers and are partial, so they never give the complete internal picture.
> 2. Incidents have a trigger plus several conditions that let it spread or last. Naming one cause hides the others, and the others are usually where the fixes are.
> 3. Facts are what the report states; interpretation is what you infer. Write them in separate columns and use "report does not say" when the source is silent.
> 4. Do we have the same dependency, how would we detect it, what would we do. In the table: factor, same dependency, detection, response.
> 5. A rolling update replaces Pods gradually within `maxUnavailable` and `maxSurge`, and a new Pod that never becomes ready stalls the rollout, so the old ready Pods stay in service.
> 6. The server can accept connections while still returning errors for real requests, so the probe passes and the broken replica is kept in service. A probe has to exercise real behaviour to catch that.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/upgrades-patching-and-end-of-life-hygiene|Career 10: Upgrades, patching and end-of-life hygiene]]. Next optional lesson: [[learn/portfolio-and-homelab-evidence-habit|Career 12: Building a portfolio and a homelab evidence habit]].

Senior reading: [[management/incident-review-programme]] for running reviews across a team, [[standards/blameless-postmortems]] for the format, [[runbooks/incident-response]] for the live response, and [[architecture/disaster-recovery-tiers-rpo-rto]] for recovery targets. Back to [[learn/index|the learning path]].

## Sources

- Google, _Site Reliability Engineering_, "Postmortem Culture: Learning from Failure" (https://sre.google/sre-book/postmortem-culture/): blameless postmortems and why they are written.
- Google, _The Site Reliability Workbook_, "Postmortem Culture" (https://sre.google/workbook/postmortem-culture/): practices for running a postmortem culture.
- Google Cloud Service Health (https://status.cloud.google.com/): an example of a provider's public incident history.
- Dan Luu, a collection of public postmortems (https://github.com/danluu/post-mortems): a curated list of links to public reports, sorted by theme.
- Kubernetes documentation, Deployments, rolling update strategy (https://kubernetes.io/docs/concepts/workloads/controllers/deployment/): `maxUnavailable`, `maxSurge` and `rollout undo`.
- Kubernetes documentation, ConfigMaps (https://kubernetes.io/docs/concepts/configuration/configmap/): how Pods consume ConfigMap values.

Not verified: the commands and outputs were not run for this page and the sample outputs are illustrative; the sample report is invented; the sources were not re-checked on 2026-12-02, and no real incident is described here.
