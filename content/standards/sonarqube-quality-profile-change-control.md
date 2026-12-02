---
title: SonarQube quality profiles and rule changes under change control
description: Keep SonarQube quality profiles in Git, review every rule activation or deactivation, detect silent drift with a scheduled job and link suppressions to the exception register.
type: standard
tags:
  - standards
  - sonarqube
  - ci-cd
  - audit
  - security
created: 2026-12-02
modified: 2026-12-02
draft: false
---

A quality profile is the list of rules SonarQube applies to one language. A [[sonarqube-quality-gates|quality gate]] only counts what the profile finds, so a rule that is deactivated stops producing issues, the gate stays green and no build fails. Weakening a profile is therefore the cheapest way to "fix" a red gate, and without change control nobody can tell it happened. This standard says who may change a profile, how the change is reviewed, how the profiles are backed up, and how an exception is tied to the register.

> [!info] Not checked against live docs
> docs.sonarsource.com was unreachable when this was written. The Web API endpoints (`api/qualityprofiles/search`, `backup`, `restore`, `copy`, `change_parent`, `activate_rule`, `deactivate_rule`, `changelog`), their parameter names and the response fields are the ones I know from SonarQube Server 10.x and later. Confirm each against the **Web API** page of your own server (`<your-server>/web_api`) and the documentation for your version before relying on it. Edition limits are not stated here; check them in the docs too.

## Scope and the rules in one table

| Rule                                                                                                                                                                    | Why                                                                                                           |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Built-in profiles (such as "Sonar way") are never assigned to a project directly, and never edited. The built-in profiles are read-only in the UI; copy or extend them. | A built-in profile changes with server upgrades, outside our review ([[sonarqube-upgrade-and-db-migration]]). |
| Every project uses a profile from our small set: one organisation base profile per language, plus an optional team child profile.                                       | Fewer profiles means fewer places for a rule to quietly vanish.                                               |
| The authoritative definition of every custom profile is a backup file in Git. The server is only where it is applied.                                                   | A reviewed merge request is the change record, and the diff is the evidence.                                  |
| Every change to `profiles/` needs approval from the profile owners. Deactivating a rule or lowering its severity also needs a linked exception.                         | Tightening is cheap to reverse. Loosening hides defects and needs a reason on record.                         |
| Only the pipeline's service account may change profiles on the server. People hold read access and the permission to edit profiles is not given to individuals.         | An edit in the UI leaves no review, so it must not be possible.                                               |
| A scheduled job compares the server to Git and fails on any difference.                                                                                                 | It catches the edit that got past the permissions, and the apply that did not take effect.                    |

## Copy or extend the built-in profile

SonarQube lets you build a custom profile from a built-in one in two ways. Check the exact menu names and behaviour in the docs for your version.

| Approach                | What you get                                                                                                | Trade-off                                                                                            |
| ----------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| **Copy** the built-in   | An independent profile with the same rules today. It does not follow later changes to the built-in profile. | New rules from a server upgrade do not appear unless you add them. Predictable, but it can go stale. |
| **Extend** the built-in | A child profile that inherits the parent's rules, including changes the parent receives later.              | An upgrade can change what your child profile checks without a merge request.                        |

This standard uses a copy for the organisation base profile, so nothing changes without a merge request. The cost is a review step in every server upgrade: compare the new built-in profile with our base and decide which new rules to activate. Add that step to the upgrade checklist in [[sonarqube-upgrade-and-db-migration]].

If you choose to extend instead, keep the rest of this note and add an upgrade-time diff of `activeRuleCount` and the active rule list, so the inherited change is still reviewed.

## Inheritance per language

```text
Sonar way (built-in, read-only)
   |  copy, once, reviewed
   v
org-base            one per language: the minimum every project gets
   |  extend (child profile)
   v
team-payments       optional: adds rules, never removes what org-base activates
```

- Create the base by copying the built-in profile, name it for what it is (`org-base`, not `Sonar way (2)`) and set it as the default for the language. Check the profile's language and name carefully: profile names are unique per language, not across languages.
- A team profile extends the base. Rules activated in the parent are inherited, and a child can activate more. Whether a child may deactivate an inherited rule depends on the SonarQube version, so check the docs for yours; our rule is that it does not, and the drift job below enforces it by diffing the activation list.
- Raise a rule's severity in the child only to make it stricter. Overriding a parameter such as a complexity threshold to a looser value is a deactivation in effect and follows the two-approval rule.
- Each language has its own profile, so the review is per language. A change to `org-base` for Java does not touch Python.

## What counts as a change

| Change                                                             | Approvals (policy) | Needs a linked exception | Notes                                                                                                                                                                                                                                |
| ------------------------------------------------------------------ | ------------------ | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Activate a rule, or raise its severity                             | 1                  | no                       | Dry-run first: see the impact check below.                                                                                                                                                                                           |
| Change a rule parameter to a stricter value                        | 1                  | no                       |                                                                                                                                                                                                                                      |
| Deactivate a rule, lower its severity, loosen a parameter          | 2                  | yes                      | The exception states the rule key, the reason, an owner and an expiry date.                                                                                                                                                          |
| Change the parent of a profile, or set a different default profile | 2                  | no                       | Changes what every project in the language is analysed with.                                                                                                                                                                         |
| Assign a project to a different profile                            | 1                  | if the new one is looser | Assign on the server through `api/qualityprofiles/add_project`, called from provisioning code in this repository (a Terraform provider or a script), not by hand in the UI. Check the endpoint for your version.                     |
| Delete a profile                                                   | 2                  | no                       | Deleting a profile also deletes its child profiles, and the default profile cannot be deleted. List the children (`parentName` in `profiles.json`) and the projects first, and confirm the behaviour in `/web_api` for your version. |

The numbers are a proposal for this standard. Adjust them with the owners and write the result here.

GitLab cannot tell an activation from a deactivation: both edit the same `profiles/*.xml` files, and `CODEOWNERS` matches by path, not by the kind of change. GitLab can enforce one fixed number of approvals per path, for example a `CODEOWNERS` section with a required count (`[Profiles][2]`) or an approval rule. So either require 2 approvals for every profile change, or treat the 1-versus-2 split above as a reviewer check that GitLab does not enforce. Code owner approval and approval rules are available only on some GitLab tiers; check the GitLab docs for your tier and version.

## Review process

1. Open a merge request that changes the backup file (or files) under `profiles/`. The diff of the XML is the diff of the rule set.
2. The description states the rule key, the language, what changes, why, and for a loosening the linked exception ID from [[vulnerability-exception-register]].
3. `CODEOWNERS` assigns `profiles/` to the profile owners, and the branch protection requires code owner approval, so GitLab enforces one approval count per path (see the note under the table above). Set the approval rules on the project; check [[branching-and-merge-standard]] for the repository baseline.
4. The pipeline runs the impact check (below) and posts the result in the merge request.
5. After merge, a manual job on the default branch applies the file to the server. The job uses a token stored in a protected, masked CI/CD variable.
6. The next scheduled drift check must pass. If it does not, the apply did not produce what Git describes.

```text title="CODEOWNERS (excerpt)"
/profiles/ @example-group/quality-profile-owners
```

Replace `@example-group/quality-profile-owners` with the real GitLab group that owns the profiles; it must be a group with at least the number of approvers you require.

### Impact check before approval

A new rule produces issues the next time each project is analysed. Before approving an activation, estimate what the gate will do. The Web API can search the rule and show how many projects use the profile, and a trial analysis of one representative project against a temporary profile shows the new issue count. Check in the docs which endpoints your version offers for this, and run the trial on a copy of the profile on a non-production project rather than on the shared one. A rule that adds hundreds of issues on new code makes the gate red for everyone; roll it out as described in [[sonarqube-quality-gates#Rolling out to an existing codebase]].

## Back up the profiles through the Web API

The backup endpoint returns the XML for one profile, and the search endpoint lists the profiles. The script writes a sorted `profiles.json` (a readable summary) and one XML file per custom profile; built-in profiles are skipped because they are not ours to restore. It uses a token as the user name with an empty password, which is the documented way to call the API with a token (confirm for your version).

```bash title="scripts/sonar-profiles.sh"
#!/usr/bin/env bash
# Export, restore or reconcile SonarQube quality profiles through the Web API.
set -Eeuo pipefail

usage() {
  cat <<'USAGE'
Usage:
  sonar-profiles.sh export <dir>      write profiles.json and one backup XML per custom profile
  sonar-profiles.sh restore <file>    create a missing profile, or add rules that are missing, from one backup XML
  sonar-profiles.sh apply <file>      reconcile the server profile to the XML: activate, deactivate and update rules
  sonar-profiles.sh plan <file>       print what apply would do, change nothing
Environment: SONAR_HOST_URL (https://...), SONAR_TOKEN (a token, never a password)
USAGE
}

tmp=""
trap 'rm -rf "${tmp:-}"' EXIT

log() { printf '%s %s\n' "$(date -u +%FT%TZ)" "$*" >&2; }

api() { curl --fail --silent --show-error --max-time 60 --user "${SONAR_TOKEN}:" "$@"; }

export_profiles() {
  local dir=$1 lang name file
  mkdir -p "${dir}"
  find "${dir}" -maxdepth 1 -name '*.xml' -delete

  api "${SONAR_HOST_URL}/api/qualityprofiles/search" |
    jq -S '[.profiles[] | {language, name, parentName, isBuiltIn, isDefault, activeRuleCount}]
           | sort_by(.language, .name)' >"${dir}/profiles.json"

  jq -r '.[] | select(.isBuiltIn | not) | [.language, .name] | @tsv' "${dir}/profiles.json" |
    while IFS=$'\t' read -r lang name; do
      file="${dir}/${lang}--$(printf '%s' "${name}" | tr -c 'A-Za-z0-9._-' '_').xml"
      log "backup ${lang}/${name} -> ${file}"
      api --get \
        --data-urlencode "language=${lang}" \
        --data-urlencode "qualityProfile=${name}" \
        "${SONAR_HOST_URL}/api/qualityprofiles/backup" >"${file}"
    done
}

restore_profile() {
  local file=$1
  [[ -f ${file} ]] || { log "no such file: ${file}"; exit 2; }
  log "restore ${file}"
  api --request POST --form "backup=@${file}" "${SONAR_HOST_URL}/api/qualityprofiles/restore" >/dev/null
}

# Print the actions that turn the server profile into the reviewed XML, one per line (tab separated):
#   activate<TAB>repo:rule<TAB>SEVERITY<TAB>k=v;k=v     (new rule, or severity or parameters differ)
#   deactivate<TAB>repo:rule                             (active on the server, absent from the XML)
# The element names below are those of the backup XML on the versions I know; check yours.
diff_profiles() {
  local want=$1 have=$2
  python3 -I - "${want}" "${have}" <<'PY'
import sys
import xml.etree.ElementTree as ET

def rules(path):
    out = {}
    for r in ET.parse(path).getroot().iter("rule"):
        key = f'{r.findtext("repositoryKey")}:{r.findtext("key")}'
        params = {p.findtext("key"): p.findtext("value") or ""
                  for p in r.iter("parameter")}
        out[key] = (r.findtext("priority"), params)
    return out

want, have = rules(sys.argv[1]), rules(sys.argv[2])
for key in sorted(want):
    if want[key] != have.get(key):
        sev, params = want[key]
        print("activate", key, sev, ";".join(f"{k}={v}" for k, v in sorted(params.items())), sep="\t")
for key in sorted(set(have) - set(want)):
    print("deactivate", key, sep="\t")
PY
}

# Reconcile one profile. restore only creates the profile or adds missing rules; every
# deactivation, severity change and parameter change goes through activate_rule and deactivate_rule.
apply_profile() {
  local file=$1 mode=${2:-apply} lang name key action rule sev params
  [[ -f ${file} ]] || { log "no such file: ${file}"; exit 2; }
  lang=$(python3 -I -c 'import sys, xml.etree.ElementTree as E; print(E.parse(sys.argv[1]).getroot().findtext("language"))' "${file}")
  name=$(python3 -I -c 'import sys, xml.etree.ElementTree as E; print(E.parse(sys.argv[1]).getroot().findtext("name"))' "${file}")
  # tmp is global: the EXIT trap removes it on every exit path, including exit 1 above.
  rm -rf "${tmp:-}"
  tmp=$(mktemp -d)

  key=$(lookup_profile_key "${lang}" "${name}")
  if [[ -z ${key} ]]; then
    [[ ${mode} == apply ]] || { log "plan: profile ${lang}/${name} does not exist; apply would create it with restore"; return 0; }
    log "create ${lang}/${name} with restore"
    restore_profile "${file}"
    key=$(lookup_profile_key "${lang}" "${name}")
    [[ -n ${key} ]] || { log "profile ${lang}/${name} not found after restore"; exit 1; }
  fi

  api --get --data-urlencode "language=${lang}" --data-urlencode "qualityProfile=${name}" \
    "${SONAR_HOST_URL}/api/qualityprofiles/backup" >"${tmp}/server.xml"
  diff_profiles "${file}" "${tmp}/server.xml" >"${tmp}/actions.tsv"
  log "${lang}/${name}: $(wc -l <"${tmp}/actions.tsv") action(s)"

  while IFS=$'\t' read -r action rule sev params; do
    log "${mode}: ${action} ${rule} ${sev:-} ${params:-}"
    [[ ${mode} == apply ]] || continue
    if [[ ${action} == activate ]]; then
      api --request POST --data-urlencode "key=${key}" --data-urlencode "rule=${rule}" \
        --data-urlencode "severity=${sev}" --data-urlencode "params=${params}" \
        "${SONAR_HOST_URL}/api/qualityprofiles/activate_rule" >/dev/null
    else
      api --request POST --data-urlencode "key=${key}" --data-urlencode "rule=${rule}" \
        "${SONAR_HOST_URL}/api/qualityprofiles/deactivate_rule" >/dev/null
    fi
  done <"${tmp}/actions.tsv"
  rm -rf "${tmp}"
  tmp=""
}

lookup_profile_key() {
  api --get --data-urlencode "language=$1" --data-urlencode "qualityProfile=$2" \
    "${SONAR_HOST_URL}/api/qualityprofiles/search" |
    jq -r --arg n "$2" '.profiles[] | select(.name == $n) | .key' | head -n 1
}

main() {
  case "${1:-}" in
    -h | --help | "") usage; exit 0 ;;
  esac
  : "${SONAR_HOST_URL:?set SONAR_HOST_URL}" "${SONAR_TOKEN:?set SONAR_TOKEN}"
  [[ ${SONAR_HOST_URL} == https://* ]] || { log "SONAR_HOST_URL must be https"; exit 2; }
  command -v jq >/dev/null || { log "jq is required"; exit 2; }
  case "$1" in
    export) export_profiles "${2:?directory required}" ;;
    restore) restore_profile "${2:?file required}" ;;
    apply) apply_profile "${2:?file required}" apply ;;
    plan) apply_profile "${2:?file required}" plan ;;
    *) usage; exit 2 ;;
  esac
}

main "$@"
```

Dependencies are `curl` and `jq`. Run the script from a CI image you maintain that contains both, pinned by digest, as [[ci-pipeline-standard]] requires.

Things to check on your server before you trust the output:

- Two exports of an unchanged profile give identical files. If the XML ordering differs between calls, normalise it (for example sort the rules) before committing, or the drift job will report noise.
- The file name replaces any character outside `A-Za-z0-9._-` with `_`. Two profile names that differ only in such characters would collide, so keep names plain.
- **`restore` is not a reconcile.** The SonarQube documentation describes restoring into an existing profile as adding the rules that are missing; it does not update rules that are already active. So a deactivated rule, a changed severity or a changed parameter in the XML is not applied by `restore`, and neither is a rollback of one. That is why the apply job uses `restore` only to create a profile or add missing rules, and reconciles everything else with `api/qualityprofiles/activate_rule` (with `severity` and `params`) and `api/qualityprofiles/deactivate_rule`. Confirm this behaviour and the parameter names (`key` for the profile, `rule`, `severity`, `params`, `reset`) on the **Web API** page of your own server (`<your-server>/web_api`), because they differ between versions.
- The element names the diff reads (`repositoryKey`, `key`, `priority`, `parameter/key`, `parameter/value`) and whether the backup includes inherited rules or the parent profile. Check both on a staging server. Parameter values that contain `;`, `=`, a tab or a newline break the `params` encoding the script builds. Rules a child profile inherits may not be deactivatable in the child; the API refuses that, and the job then fails on purpose so a person looks at it.

## Pipeline jobs

```yaml title=".gitlab-ci.yml (SonarQube profile control)"
.sonar-profiles:
  image: $CI_TOOLS_IMAGE # curl, jq and git, pinned by digest; set as a CI/CD variable
  variables:
    SONAR_HOST_URL: https://sonar.example.com # replace with your server's https URL

sonar-profiles-drift:
  extends: .sonar-profiles
  stage: audit
  script:
    - ./scripts/sonar-profiles.sh export profiles
    - |
      if [ -n "$(git status --porcelain -- profiles/)" ]; then
        git status --short -- profiles/
        git --no-pager diff -- profiles/ | head -200
        echo "The server differs from Git. Revert the change on the server, or record it by merge request." >&2
        exit 1
      fi
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule" && $SONAR_PROFILE_DRIFT == "true"

sonar-profiles-apply:
  extends: .sonar-profiles
  stage: deploy
  resource_group: sonarqube-profiles
  environment: sonarqube-profiles
  script:
    - |
      for file in profiles/*.xml; do
        ./scripts/sonar-profiles.sh plan "${file}"
      done
      for file in profiles/*.xml; do
        ./scripts/sonar-profiles.sh apply "${file}"
      done
    - ./scripts/sonar-profiles.sh export profiles
    - git diff --exit-code -- profiles/ # the server must now match Git
  when: manual
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      changes: [profiles/**/*]
```

- The apply job reconciles; it does not just restore. For each reviewed XML, `apply` creates the profile if it is missing, diffs the XML against the server's own export of the profile, and calls `activate_rule` or `deactivate_rule` for every difference. The closing export and `git diff --exit-code` prove the result: any rule the API refused shows up as a difference and fails the job. `plan` prints the actions and changes nothing, but it runs inside the same manual job, so its output stays in the job log as the record of what was applied, not as a separate pre-approval check.
- `SONAR_TOKEN` is a masked CI/CD variable. For the apply job, scope it to a protected environment (`sonarqube-profiles`) so only the default branch can read it, and give its owner the global permission to administer quality profiles and nothing else. The drift job needs only a read token.
- The drift job is schedule-only on purpose. `export` rewrites `profiles/` from the server, which still holds the default-branch state, so on a merge request that changes a profile it would always report a difference. To check a merge request's own change, apply it on a staging server before merge; if you want a merge request check, export to a temporary directory and diff it against the target branch version of the files (`git show $CI_MERGE_REQUEST_DIFF_BASE_SHA:profiles/<file>`), never against the merge request's working tree.
- Create the `audit` and `deploy` stages if your pipeline does not have them. Create the schedule (nightly is a sensible start) with the variable `SONAR_PROFILE_DRIFT=true`, owned by a shared bot account and not by a person who may leave. See [[scheduled-jobs-standard]].
- Tell people who the owners are and where to see the failing job: a failed drift job should page nobody but must open a ticket within a day. A failure that sits for a week is the control not working.

## Show the change history

The server keeps a per-profile change log, which the Web API exposes (`api/qualityprofiles/changelog`, with the language and profile name). Keep it as a second source of evidence next to Git: it records who activated or deactivated a rule on the server, including changes that bypassed the merge request.

```bash
curl --fail --silent --show-error --user "${SONAR_TOKEN}:" --get \
  --data-urlencode "language=java" \
  --data-urlencode "qualityProfile=org-base" \
  "${SONAR_HOST_URL}/api/qualityprofiles/changelog" | jq '.events[:20]'
```

Check the field names in the response for your version. An entry that has no matching merge request is an incident for the profile owners: find who made it, put it back, and find out why the permission allowed it.

## Suppressions and exceptions

Deactivating a rule everywhere is the blunt tool. Most needs are narrower, and each narrower tool has its own record:

| Need                                       | Tool                                                                                        | Record                                                                                                     |
| ------------------------------------------ | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| One finding is wrong or accepted           | Resolve the issue in SonarQube (false positive or accepted), or an inline `NOSONAR` comment | An entry in [[vulnerability-exception-register]] with owner and expiry, linked in the comment or the issue |
| One project needs different thresholds     | A project-level exclusion or a team child profile                                           | The merge request that adds it, with the same exception link                                               |
| A rule is wrong for the whole organisation | Deactivate in `org-base`                                                                    | Two approvals and an exception that names the rule key and the review date                                 |

Resolve issues with a comment that holds the exception ID, so the issue and the register point at each other. Restrict who may resolve issues as "false positive" or "accepted", and review the list on the cadence set in [[sonarqube-quality-gates#Avoiding gaming the metrics]]. The exception's expiry is what stops a "temporary" loosening from becoming permanent: when it passes, the owner re-activates the rule or renews the exception with a new review.

## Evidence for an audit

A reviewer who asks "how do you control what SonarQube checks?" gets a short answer made of artefacts, not screenshots:

- The merge requests that touched `profiles/`, with approvers and linked exceptions.
- The nightly drift job history: green runs, and each failure with its ticket.
- The change log export for each profile, kept with the quarterly review.

Which control a given framework maps this to is for your auditor to decide; see [[soc2-for-ci-cd-controls]] and [[change-management-controls-and-pipeline-evidence]] for how these artefacts fit the wider change-management story.

## Validate

```bash
export SONAR_HOST_URL="https://sonar.example.com"   # your server
# SONAR_TOKEN comes from your secret store

# 1. The profile list on the server matches Git (project assignments are checked separately, for example with api/qualityprofiles/projects per profile).
./scripts/sonar-profiles.sh export /tmp/profiles-check
diff <(jq -S . profiles/profiles.json) <(jq -S . /tmp/profiles-check/profiles.json) && echo "server matches Git"

# 2. The default profile of each language is ours, not built-in (check the parameters in your version).
curl --fail -sS --user "${SONAR_TOKEN}:" --get \
  --data-urlencode "language=java" \
  "${SONAR_HOST_URL}/api/qualityprofiles/search" | jq '.profiles[] | {name, isBuiltIn, isDefault}'
```

Expected: the diff prints nothing and "server matches Git", and the default profile for each language is `org-base` and not built-in. Then make one deliberate change on a **test** server (deactivate one rule in the UI) and run the drift job: it must fail and show the file that changed.

## Troubleshooting

| Symptom                                                                          | Likely cause                                                                          | Check and fix                                                                                                     |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| The gate turned green with no code change                                        | A rule was deactivated or a profile changed                                           | Read the profile change log and the drift job; run `plan` and `apply` from Git.                                   |
| The gate turned red for every project after an approved change                   | A rule activation raised new issues on new code                                       | Revert the merge request, apply, then roll the rule out in report-only mode first.                                |
| The drift job fails every night with a different file each time                  | Export ordering is not stable, or `activeRuleCount` changes with a plugin update      | Normalise the XML before committing; after a server upgrade, commit the new baseline in a reviewed merge request. |
| `401` or `403` from the API                                                      | The token expired, or the account lacks the permission to administer quality profiles | Check the token and the global permission. Never widen a read token to fix an apply.                              |
| `restore` or `apply` fails with a message about the language or a missing plugin | The language plugin for the profile is not installed on that server                   | Install it, or apply on a server with the same plugins; staging must mirror production.                           |
| A project shows "no profile" or analyses with the language default               | The profile it used was deleted or renamed                                            | Assign the project to the right profile; keep names stable.                                                       |
| New rules appear in a child profile after the upgrade                            | The child extends a built-in profile (inherits changes), not a copy                   | Review the new rules and keep or deactivate them through a merge request.                                         |
| A project's gate result does not match the profile you expect                    | The project is assigned to another profile, or the analysis ran before the change     | Check the project's assigned profile, re-run the analysis; see [[sonarqube-analysis-stuck-or-gate-missing]].      |

## Rollback

1. **Revert in Git first.** `git revert` the merge request that changed `profiles/`, merge it through the normal review (use the fast path of your emergency procedure if the gate is blocking every project), and run the apply job. The previous XML is the previous state.
2. **If the server is wrong and Git is right**, run the apply job on the default branch without a new merge request; it reconciles every file (activating, deactivating and resetting rule settings through the API) and then checks that the export matches. Do not rely on `restore` alone for this: it does not deactivate rules or change settings of rules that are already active.
3. **If both are wrong** (a bad rule landed in Git), restore the last good file with `git checkout <good-sha> -- profiles/<file>.xml`, commit it as a new merge request, and apply.
4. **Make it non-blocking while you investigate** with the same temporary measure as in [[sonarqube-quality-gates#Rollback]], recorded as an exception with an owner and an end date.
5. Before the first real apply, run the whole cycle on staging: export, then on the server deactivate one rule and change the severity of another, run `plan` and `apply`, export again, and confirm that the export matches Git and that no copy of the profile was created. Separately, activate an extra rule and change the severity of another rule on the server, then confirm that a plain `restore` of the Git XML leaves the extra rule active and the severity changed, as the documentation describes. None of this was verified for this note.

Applying does not re-evaluate past analyses. The new rule set applies from the next analysis of each project.

## Related

- [[sonarqube-quality-gates]]
- [[sonarqube-upgrade-and-db-migration]]
- [[sonarqube-platform-architecture]]
- [[sonarqube-vs-semgrep-vs-codeql]]
- [[vulnerability-exception-register]]
- [[soc2-for-ci-cd-controls]]
- [[change-management-controls-and-pipeline-evidence]]
- [[production-change-checklist]]
- [[code-review]]

## Sources

- [SonarQube Server documentation](https://docs.sonarsource.com/), quality profiles and the Web API reference: not reachable when this note was written. The same reference is served by your own server at `/web_api`, and it is the authority for the endpoint and parameter names used above.
