---
title: Credential rotation evidence for audits
description: Prove that GitLab, Artifactory and SonarQube tokens, GCP keys and secret versions rotate within a maximum age, with a report, a scheduled check and retention.
type: pattern
tags:
  - compliance
  - security
  - audit
  - gcp
  - gitlab-ci
  - artifactory
  - sonarqube
created: 2026-12-08
modified: 2026-12-09
draft: false
---

An auditor does not ask whether you have a rotation policy. They ask to see, for a sample of credentials, that none lived longer than the policy allows, and what happened when one did. This note builds that proof for the static credentials that remain after keyless CI: a per-credential record, an over-age report, a scheduled GitLab CI check that fails or opens an issue, and an evidence store with retention. How to rotate without breaking consumers is in [[patterns/secret-rotation-without-downtime]]; this note proves that it happened on time.

> [!warning] Not legal or audit advice
> This is general engineering guidance. Your auditor, assessor or legal counsel decides what satisfies a control or a legal obligation; check control numbers and wording against the current edition of the framework. The maximum ages below are examples, not requirements.

> [!info] What was checked
> The GitLab endpoints, parameters, response fields and anchors for personal, project and group access tokens and for issues were read in the GitLab documentation on 2026-12-08. So were the predefined variables `CI_SERVER_URL` and `CI_API_V4_URL`, the prerequisites for project access tokens, the access token scopes, the "Create issues" row of the permissions table, the `$CI_PIPELINE_SOURCE == "schedule"` rule examples and the pipeline schedule owner rules. The `gcloud` flags were read in the help text of `gcloud` 570.0.0 on the same day, and the JSON field names for service account keys (`validAfterTime`, `validBeforeTime`, `disabled`) and secret versions (`createTime`, `state`) in the API message definitions bundled with that SDK. The two scripts were run only against stub `gcloud` and `curl` commands that return sample JSON, never against Google Cloud, GitLab, Artifactory or SonarQube. The runs covered every usage error (exit 2), the age, expiry, disabled and exception statuses, the 90-day exception cap including its boundary, GitLab paging, issue creation and the evidence retrieval commands. The two `curl -K` authentication headers were sent to a local test server only. The GitLab URL and ID checks, the glob-safe lists, the owner lookup by credential key, the empty-run failure and the confidential issue and note calls were exercised against the same stubs. So were the checks added after review: name and token character checks, the page cap, rolled-over exception dates such as `2027-02-30`, cells that try to start a quick action (a line starting with `/close` after a newline, a NEL character or the Unicode line and paragraph separators U+2028 and U+2029, re-run on 2026-12-09), and reuse of an open issue only when its author is the token's own user. The `confidential`, `author.id` and `author.username` fields of the issue list response and the `id` and `username` fields of `GET /user` were read in the GitLab API documentation on 2026-12-09. On 2026-12-09 the `gcloud` stub was rewritten to return JSON shaped like real `gcloud ... --format=json` output (the full key and version objects with their `name` paths, `validAfterTime`, `validBeforeTime`, `disabled`, `createTime` and `state`, not pre-shaped fields), and the whole report script was re-run end to end against it with over-age, excepted, due-soon, expired, disabled and healthy credentials, followed by the issue script and the evidence retrieval `jq` line. That run showed that the two listings under "GCP: the commands behind the script" failed with `Cannot index array with string` because `.name | split("/") | last` sat unparenthesised inside an array, so the comma made `.validAfterTime` apply to the split result; both are now parenthesised and print one row per key and version. The script's own `jq` filters were already correct.

> [!note] Not verified
> Not checked, and marked again where they appear: the Artifactory token list endpoint and its response fields (read only as a search excerpt of the JFrog documentation), every SonarQube response field and whether SonarQube accepts a bearer token or basic authentication (this varies by version), the exact JSON that `gcloud ... --format=json` prints on a live project (the field names come from the SDK's API definitions, not from a live run), the IAM permission names for the read-only role, whether the `read_api` scope is enough for the GitLab list calls, whether `GET /user` answers for a project access token (the page documents `id` and `username` but says nothing about bot users; the issue script then reuses no issue and opens a new one), and every Google Cloud documentation page. When this note was written, `cloud.google.com` redirected to `docs.cloud.google.com`, which could not be reached from the network the note was written on, so the key listing and the `9999-12-31` expiry value, the organisation policy `iam.serviceAccountKeyExpiryHours`, the `SECRET_ROTATE` event and the Policy Intelligence page were not read; each of those statements is marked as unread where it appears. `shellcheck` was not available, so the scripts were run but not linted.

## What the control says

State the control in one sentence an auditor can test: **every static credential in scope is replaced, or revoked, before it reaches its maximum age, and every exception is approved, time-limited and recorded.** Three things make that testable:

- **An inventory.** A list of credentials with owner and creation time. Without it, the sample the auditor draws is the sample you chose.
- **A maximum age per class.** Set by your policy, not by the tool. The table is an example.
- **A repeated, retained check.** One report proves one day. A scheduled run, kept for the audit period, proves the control operated.

| Credential class                 | Example maximum age | Where the age comes from              |
| -------------------------------- | ------------------- | ------------------------------------- |
| GCP service account key (user)   | 90 days             | `validAfterTime` of the key           |
| Secret Manager version (enabled) | 90 days             | `createTime` of the version           |
| GitLab project or group token    | 90 days             | `created_at` of the token             |
| GitLab personal access token     | 90 days             | `created_at` of the token             |
| Artifactory access token         | 30 days             | `issued_at` of the token (unverified) |
| SonarQube user token             | 90 days             | Creation time (field name unverified) |

Prefer no credential at all where you can: [[adr/0026-keyless-ci-auth-with-workload-identity-federation]] removes service account keys from CI, and [[patterns/artifactory-access-tokens-and-oidc-for-ci]] mints Artifactory tokens per job. This note covers what is left.

## The per-credential record

One JSON object per credential per run, stored as JSON Lines. Keep the identifiers and times, never the secret value.

| Field           | Type             | Meaning                                                                             |
| --------------- | ---------------- | ----------------------------------------------------------------------------------- |
| `credential_id` | string           | Stable key: `system:scope:subject:id`, for example `gcp-sa-key:acme-prod:ci@...:k1` |
| `system`        | string           | `gcp-sa-key`, `gcp-secret-version`, `gitlab-project-token`, `gitlab-pat`, and so on |
| `scope`         | string           | GCP project ID, GitLab project ID or `user:<id>`                                    |
| `subject`       | string           | Service account email, secret name or token name                                    |
| `owner`         | string           | Owning team, joined from your registry by credential key; `unassigned` is a finding |
| `created_at`    | RFC 3339 UTC     | When this credential value was created                                              |
| `expires_at`    | RFC 3339 or null | Expiry set on the credential itself; `null` means none                              |
| `last_used_at`  | RFC 3339 or null | Where the system reports it (GitLab does); otherwise `null`                         |
| `age_days`      | integer          | Whole days from `created_at` to `checked_at`                                        |
| `max_age_days`  | integer          | The limit applied in this run                                                       |
| `no_expiry`     | boolean or null  | `true` when the system supports expiry and none is set; `null` for secret versions  |
| `disabled`      | boolean          | `true` for a disabled service account key; always `false` for the other systems     |
| `status`        | string           | `ok`, `due_soon`, `over_age`, `expired`, `disabled` or `excepted`                   |
| `exception_id`  | string or null   | Ticket or register ID of the approved exception                                     |
| `checked_at`    | RFC 3339 UTC     | When the report ran                                                                 |
| `run_id`        | string           | The CI pipeline ID, so a record links back to its job log                           |

Statuses are decided in this order: a valid, unexpired exception wins, then `disabled`, then `expired`, then `over_age`, then `due_soon` (80 percent of the maximum by default), else `ok`. An expired credential is not a rotation failure, so it is reported but does not fail the run. A disabled key still exists and can be re-enabled, so delete it once the retention window for rollback has passed.

One rule for Secret Manager versions: every `ENABLED` version is a live credential, not only the newest one, so an old enabled version is reported as `over_age` even when a fresh one exists. That is intended: the overlap window in [[patterns/secret-rotation-without-downtime]] ends with disabling the old version, and the report shows when it did not.

## The report script

The script writes `credential-report.jsonl` and exits 1 when anything is `over_age`. It needs `bash`, `gcloud`, `jq` and `curl`. Run it by hand first, as a user with read access, before wiring it into CI.

```bash title="scripts/credential-age-report.sh"
#!/usr/bin/env bash
# Build one JSON line per static credential and fail when any is older than MAX_AGE_DAYS.
set -Eeuo pipefail
trap 'echo "error: line ${LINENO}: ${BASH_COMMAND}" >&2; exit 2' ERR

usage() {
  cat <<'USAGE'
Usage: credential-age-report.sh [--help]

Environment:
  GCP_PROJECTS         space-separated project IDs to scan (required; each must look like a GCP project ID)
  MAX_AGE_DAYS         maximum credential age in days, integer 1 or more (default 90)
  WARN_PERCENT         report "due_soon" from this percent of the maximum, integer 1-100 (default 80)
  OUT_FILE             output JSON Lines file (default credential-report.jsonl)
  EXCEPTIONS_FILE      JSON array of {credential_id, id, approved, until}; dates are YYYY-MM-DD
                       (default: none). An entry counts only if approved is not in the future and
                       until is after approved and at most 90 days after it; a rejected entry is
                       logged and its credential is reported as usual.
  OWNERS_FILE          JSON object mapping a key to the owning team (default: none). A key is the full
                       credential_id, or system:scope:subject; for service account keys the bare
                       service account email also works. A token name alone never matches.
  FAIL_ON_NO_EXPIRY    1 = also fail on credentials with no expiry date, 0 = do not (default 0)
  GITLAB_URL, GITLAB_READ_TOKEN, GITLAB_PROJECT_IDS
                       optional: scan project access tokens (space-separated numeric IDs); GITLAB_URL
                       (must start with https://) and GITLAB_READ_TOKEN are required when
                       GITLAB_PROJECT_IDS is set
  COLLECT_GITLAB_PAT   1 = also list all personal access tokens (needs an administrator token), 0 = do not (default 0)
  EXTRA_RECORDS_FILE   optional JSON Lines file in the same schema (Artifactory, SonarQube)

Exit codes: 0 all within limit, 1 at least one over limit, 2 usage, input or collection error
(including a run that found no credentials at all).
USAGE
}

die() { echo "error: $*" >&2; exit 2; }

[[ "${1:-}" == "--help" ]] && { usage; exit 0; }
[[ $# -eq 0 ]] || { usage >&2; exit 2; }

# Usage errors exit 2, never 1: the CI wrapper reads 1 as "credentials over age".
GCP_PROJECTS="${GCP_PROJECTS:-}"
MAX_AGE_DAYS="${MAX_AGE_DAYS:-90}"
WARN_PERCENT="${WARN_PERCENT:-80}"
OUT_FILE="${OUT_FILE:-credential-report.jsonl}"
FAIL_ON_NO_EXPIRY="${FAIL_ON_NO_EXPIRY:-0}"
COLLECT_GITLAB_PAT="${COLLECT_GITLAB_PAT:-0}"
NOW_EPOCH="${NOW_EPOCH:-$(date -u +%s)}"
# The longest exception the policy allows; keep in step with compliance/policy-exception-and-waiver-process.
EXCEPTION_MAX_DAYS=90

[[ -n "${GCP_PROJECTS//[[:space:]]/}" ]] || die "GCP_PROJECTS is required (space-separated project IDs)"
[[ "${MAX_AGE_DAYS}" =~ ^[1-9][0-9]*$ ]] || die "MAX_AGE_DAYS must be an integer of 1 or more, got '${MAX_AGE_DAYS}'"
{ [[ "${WARN_PERCENT}" =~ ^[1-9][0-9]{0,2}$ ]] && ((WARN_PERCENT <= 100)); } || die "WARN_PERCENT must be an integer from 1 to 100, got '${WARN_PERCENT}'"
[[ "${FAIL_ON_NO_EXPIRY}" =~ ^[01]$ ]] || die "FAIL_ON_NO_EXPIRY must be 0 or 1, got '${FAIL_ON_NO_EXPIRY}'"
[[ "${COLLECT_GITLAB_PAT}" =~ ^[01]$ ]] || die "COLLECT_GITLAB_PAT must be 0 or 1, got '${COLLECT_GITLAB_PAT}'"
[[ "${NOW_EPOCH}" =~ ^[0-9]+$ ]] || die "NOW_EPOCH must be epoch seconds, got '${NOW_EPOCH}'"
if [[ -n "${GITLAB_PROJECT_IDS:-}" || "${COLLECT_GITLAB_PAT}" == "1" ]]; then
  [[ -n "${GITLAB_URL:-}" ]] || die "GITLAB_URL is required to scan GitLab tokens"
  [[ "${GITLAB_URL}" == https://* ]] || die "GITLAB_URL must start with https:// (the token is sent in a header)"
  [[ -n "${GITLAB_READ_TOKEN:-}" ]] || die "GITLAB_READ_TOKEN is required to scan GitLab tokens"
  # The token goes into a curl config line: a quote or newline would add a second setting.
  [[ "${GITLAB_READ_TOKEN}" =~ ^[A-Za-z0-9._-]+$ ]] || die "GITLAB_READ_TOKEN has characters a GitLab token never contains"
fi
# Split the lists without globbing and check every item before it reaches a command or a URL.
# (GCP project IDs: 6 to 30 characters, lower case letters, digits and hyphens. The
# ${arr[@]+"${arr[@]}"} form keeps an empty list working with set -u on bash before 4.4.)
read -r -a PROJECT_LIST <<<"${GCP_PROJECTS}"
for project in "${PROJECT_LIST[@]}"; do
  [[ "${project}" =~ ^[a-z][a-z0-9-]{4,28}[a-z0-9]$ ]] || die "GCP_PROJECTS: '${project}' is not a project ID"
done
read -r -a GITLAB_ID_LIST <<<"${GITLAB_PROJECT_IDS:-}"
for pid in ${GITLAB_ID_LIST[@]+"${GITLAB_ID_LIST[@]}"}; do
  [[ "${pid}" =~ ^[0-9]+$ ]] || die "GITLAB_PROJECT_IDS: '${pid}' is not a numeric project ID"
done
[[ -z "${EXCEPTIONS_FILE:-}" || -r "${EXCEPTIONS_FILE}" ]] || die "EXCEPTIONS_FILE is not readable: ${EXCEPTIONS_FILE}"
[[ -z "${OWNERS_FILE:-}" || -r "${OWNERS_FILE}" ]] || die "OWNERS_FILE is not readable: ${OWNERS_FILE}"
[[ -z "${EXTRA_RECORDS_FILE:-}" || -r "${EXTRA_RECORDS_FILE}" ]] || die "EXTRA_RECORDS_FILE is not readable: ${EXTRA_RECORDS_FILE}"

log() { printf '%s %s\n' "$(date -u +%FT%TZ)" "$*" >&2; }
RAW="$(mktemp)"
trap 'rm -f "${RAW}"' EXIT

# Service account keys: user-managed only. validBeforeTime 9999-... means "never expires".
collect_sa_keys() {
  local project="$1" accounts sa
  accounts="$(gcloud iam service-accounts list --project="${project}" --format='value(email)')"
  while IFS= read -r sa; do
    [[ -n "${sa}" ]] || continue
    # Names come from the project; one that starts with a hyphen would be read as a gcloud flag.
    [[ "${sa}" =~ ^[A-Za-z0-9_][A-Za-z0-9_.@-]*$ ]] || die "service account name $(printf '%q' "${sa}") has unexpected characters"
    gcloud iam service-accounts keys list --iam-account="${sa}" --managed-by=user --format=json |
      jq -c --arg project "${project}" --arg sa "${sa}" '
        .[] | {
          credential_id: ("gcp-sa-key:" + $project + ":" + $sa + ":" + (.name | split("/") | last)),
          system: "gcp-sa-key",
          scope: $project,
          subject: $sa,
          created_at: .validAfterTime,
          expires_at: (if (.validBeforeTime // "9999") | startswith("9999") then null else .validBeforeTime end),
          last_used_at: null,
          disabled: (.disabled // false)
        }' >>"${RAW}"
  done <<<"${accounts}"
}

# Secret Manager: every ENABLED version is a live credential, not only the newest.
collect_secret_versions() {
  local project="$1" secrets secret
  secrets="$(gcloud secrets list --project="${project}" --format='value(name.basename())')"
  while IFS= read -r secret; do
    [[ -n "${secret}" ]] || continue
    [[ "${secret}" =~ ^[A-Za-z0-9_][A-Za-z0-9_-]*$ ]] || die "secret name $(printf '%q' "${secret}") has unexpected characters"
    gcloud secrets versions list "${secret}" --project="${project}" --filter='state=ENABLED' --format=json |
      jq -c --arg project "${project}" --arg secret "${secret}" '
        .[] | {
          credential_id: ("gcp-secret-version:" + $project + ":" + $secret + ":" + (.name | split("/") | last)),
          system: "gcp-secret-version",
          scope: $project,
          subject: $secret,
          created_at: .createTime,
          expires_at: null,
          last_used_at: null,
          disabled: false
        }' >>"${RAW}"
  done <<<"${secrets}"
}

# GitLab: page through a list endpoint and print one JSON object per line. A server that
# never returns an empty page would loop until the job timeout, so the page count is capped.
gitlab_list() {
  local path="$1" sep="?" page=1 body max_pages=100
  [[ "${path}" == *\?* ]] && sep="&"
  while ((page <= max_pages)); do
    body="$(curl --fail --silent --show-error --proto '=https' --max-time 30 \
      -K <(printf 'header = "PRIVATE-TOKEN: %s"\n' "${GITLAB_READ_TOKEN}") \
      "${GITLAB_URL}/api/v4/${path}${sep}per_page=100&page=${page}")"
    [[ "$(jq 'length' <<<"${body}")" -gt 0 ]] || return 0
    jq -c '.[]' <<<"${body}"
    page=$((page + 1))
  done
  die "${path}: still returning data after ${max_pages} pages of 100"
}

collect_gitlab_project_tokens() {
  local pid="$1"
  gitlab_list "projects/${pid}/access_tokens?state=active" |
    jq -c --arg pid "${pid}" '{
      credential_id: ("gitlab-project-token:" + $pid + ":" + (.id | tostring)),
      system: "gitlab-project-token",
      scope: $pid,
      subject: .name,
      created_at: .created_at,
      expires_at: .expires_at,
      last_used_at: .last_used_at,
      disabled: false
    }' >>"${RAW}"
}

collect_gitlab_pats() {
  gitlab_list "personal_access_tokens?state=active" |
    jq -c '{
      credential_id: ("gitlab-pat:" + (.id | tostring)),
      system: "gitlab-pat",
      scope: ("user:" + (.user_id | tostring)),
      subject: .name,
      created_at: .created_at,
      expires_at: .expires_at,
      last_used_at: .last_used_at,
      disabled: false
    }' >>"${RAW}"
}

for project in "${PROJECT_LIST[@]}"; do
  log "scanning ${project}"
  collect_sa_keys "${project}"
  collect_secret_versions "${project}"
done

for pid in ${GITLAB_ID_LIST[@]+"${GITLAB_ID_LIST[@]}"}; do collect_gitlab_project_tokens "${pid}"; done
if [[ "${COLLECT_GITLAB_PAT}" == "1" ]]; then
  collect_gitlab_pats
fi
if [[ -n "${EXTRA_RECORDS_FILE:-}" ]]; then cat "${EXTRA_RECORDS_FILE}" >>"${RAW}"; fi

# Keep only exceptions with an approval date and a bounded end date; log the rest.
EXC='[]'
if [[ -n "${EXCEPTIONS_FILE:-}" ]]; then
  CHECKED="$(jq -c --argjson now "${NOW_EPOCH}" --argjson cap "${EXCEPTION_MAX_DAYS}" '
    # A date jq would silently roll over (2027-02-31 becomes 2027-03-03) is rejected: the
    # parsed value must print back as the same string.
    def day: if type == "string" and test("^[0-9]{4}-[0-9]{2}-[0-9]{2}$")
             then . as $s | (($s + "T00:00:00Z") | try fromdateiso8601 catch null)
                  | if . != null and (strftime("%Y-%m-%d") == $s) then . else null end
             else null end;
    map(. as $e | ($e.approved | day) as $a | ($e.until | day) as $u
      | {entry: $e, problem: (
          if (($e.credential_id // "") == "") or (($e.id // "") == "") then "credential_id and id are required"
          elif $a == null or $u == null then "approved and until must be YYYY-MM-DD dates"
          elif $a > $now then "approved is in the future"
          elif $u <= $a then "until is not after approved"
          elif ($u - $a) > ($cap * 86400) then "until is more than \($cap) days after approved"
          else null end)})' "${EXCEPTIONS_FILE}")"
  jq -r '.[] | select(.problem != null)
         | "REJECTED exception \(.entry.id // "?") for \(.entry.credential_id // "?"): \(.problem)"' <<<"${CHECKED}" >&2
  EXC="$(jq -c '[.[] | select(.problem == null) | .entry]' <<<"${CHECKED}")"
fi
OWN='{}'
[[ -n "${OWNERS_FILE:-}" ]] && OWN="$(jq -c '.' "${OWNERS_FILE}")"

jq -c \
  --argjson now "${NOW_EPOCH}" --argjson max "${MAX_AGE_DAYS}" --argjson warn "${WARN_PERCENT}" \
  --argjson fail_no_expiry "${FAIL_ON_NO_EXPIRY}" --argjson exc "${EXC}" --argjson owners "${OWN}" \
  --arg checked_at "$(date -u -d "@${NOW_EPOCH}" +%FT%TZ 2>/dev/null || date -u -r "${NOW_EPOCH}" +%FT%TZ)" \
  --arg run_id "${CI_PIPELINE_ID:-manual}" '
  def ts: sub("\\.[0-9]+"; "") | if test("^[0-9]{4}-[0-9]{2}-[0-9]{2}$") then . + "T00:00:00Z" else . end | fromdateiso8601;
  . as $r
  | ($owners[$r.credential_id]
      // $owners[$r.system + ":" + $r.scope + ":" + $r.subject]
      // (if $r.system == "gcp-sa-key" then $owners[$r.subject] else null end)
      // "unassigned") as $owner
  | (($now - ($r.created_at | ts)) / 86400 | floor) as $age
  | ([$exc[] | select(.credential_id == $r.credential_id and ((.until | ts) > $now))] | .[0]) as $e
  | ($r.expires_at != null) as $has_expiry
  | ($has_expiry and (($r.expires_at | ts) <= $now)) as $expired
  | $r + {
      owner: $owner,
      age_days: $age,
      max_age_days: $max,
      no_expiry: (if $r.system == "gcp-secret-version" then null else ($has_expiry | not) end),
      exception_id: ($e.id // null),
      checked_at: $checked_at,
      run_id: $run_id,
      status: (
        if $e != null then "excepted"
        elif $r.disabled then "disabled"
        elif $expired then "expired"
        elif $age > $max then "over_age"
        elif ($fail_no_expiry == 1 and $r.system != "gcp-secret-version" and ($has_expiry | not)) then "over_age"
        elif ($age * 100) >= ($max * $warn) then "due_soon"
        else "ok" end)
    }' "${RAW}" >"${OUT_FILE}"

[[ -s "${OUT_FILE}" ]] || die "no credentials were collected from ${GCP_PROJECTS}: refusing to report an empty run as clean"
log "wrote $(wc -l <"${OUT_FILE}" | tr -d ' ') records to ${OUT_FILE}"
jq -r -s '
  group_by(.system)[] | [.[0].system, length,
    (map(select(.status == "over_age")) | length),
    (map(select(.status == "due_soon")) | length),
    (map(select(.no_expiry == true)) | length)] | @tsv' "${OUT_FILE}" |
  awk -F'\t' 'BEGIN { printf "%-22s %6s %9s %9s %9s\n", "system", "total", "over_age", "due_soon", "no_expiry" }
               { printf "%-22s %6s %9s %9s %9s\n", $1, $2, $3, $4, $5 }'

OVER="$(jq -s '[.[] | select(.status == "over_age")] | length' "${OUT_FILE}")"
if [[ "${OVER}" -gt 0 ]]; then
  log "FAIL: ${OVER} credential(s) older than ${MAX_AGE_DAYS} days"
  jq -r 'select(.status == "over_age") | [.credential_id, .owner, .age_days] | @tsv' "${OUT_FILE}" >&2
  exit 1
fi
log "OK: no credential over ${MAX_AGE_DAYS} days"
```

Run it:

```bash
export GCP_PROJECTS="acme-prod acme-stage"   # change: the projects in scope
export MAX_AGE_DAYS=90                       # change: your policy
./scripts/credential-age-report.sh
echo "exit code: $?"
```

Read the result with `jq`:

```bash
# Everything over the limit, oldest first
jq -r 'select(.status == "over_age") | [.age_days, .credential_id, .owner] | @tsv' credential-report.jsonl | sort -rn

# Service account keys that never expire
jq -r 'select(.system == "gcp-sa-key" and .no_expiry) | .credential_id' credential-report.jsonl

# Credentials nobody owns
jq -r 'select(.owner == "unassigned") | .credential_id' credential-report.jsonl
```

### GCP: the commands behind the script

The script wraps two listings. Run them by hand when you want to see the raw data. Both flags are in the `gcloud` reference: [`keys list`](https://docs.cloud.google.com/sdk/gcloud/reference/iam/service-accounts/keys/list) (`--managed-by=user`, `--created-before`) and [`versions list`](https://docs.cloud.google.com/sdk/gcloud/reference/secrets/versions/list) (`--filter`).

```bash
PROJECT_ID="acme-prod"                                          # change
SA="ci-deployer@acme-prod.iam.gserviceaccount.com"             # change

# User-managed keys created more than 90 days ago (GNU date; on macOS use: date -u -v-90d +%Y-%m-%dT%H:%M:%SZ)
CUTOFF="$(date -u -d '90 days ago' +%Y-%m-%dT%H:%M:%SZ)"
gcloud iam service-accounts keys list --iam-account="${SA}" --managed-by=user \
  --created-before="${CUTOFF}" --format=json | jq -r '.[] | [(.name | split("/") | last), .validAfterTime, .validBeforeTime] | @tsv'

# Enabled versions of one secret, newest first
gcloud secrets versions list db-password --project="${PROJECT_ID}" \
  --filter='state=ENABLED' --sort-by='~createTime' --format=json \
  | jq -r '.[] | [(.name | split("/") | last), .createTime, .state] | @tsv'
```

User-managed keys have no expiry unless something sets one. Google's examples show `validBeforeTime` as `9999-12-31T23:59:59Z` for them (from a search excerpt of the Google page; not read, so check what your `gcloud` prints), and the script treats that value as `expires_at: null`. The organisation policy `iam.serviceAccountKeyExpiryHours` is described, in a search excerpt that I did not read in full, as setting an expiry on keys created after it is enforced and leaving existing keys alone, with a warning that it can cause outages (check the current page). Enforce it only after key creation is already restricted ([[compliance/gcp-organization-policy-guardrails]]).

To find keys nobody uses, add the service account usage data from Policy Intelligence ([Google Cloud documentation](https://docs.cloud.google.com/policy-intelligence/docs/activity-analyzer-service-account-authentication), not read in detail for this note). A key that is old and unused should be deleted, not rotated.

Secret Manager can also send a rotation reminder: `gcloud secrets create` has `--next-rotation-time` and `--rotation-period`, and the `SECRET_ROTATE` event is published to the topics set with `--topics` (the flags are in the `gcloud` help I read; the event behaviour is from a search excerpt of the Google notifications page, not read, so check it). That is a notification, not proof. Your own rotation job still has to add the version, and this report still has to show it happened.

A read-only identity for the report needs permission to list service accounts and keys, and to list secrets and versions, and nothing that reads secret payloads. A custom role with `iam.serviceAccounts.list`, `iam.serviceAccountKeys.list`, `secretmanager.secrets.list` and `secretmanager.versions.list` should be enough; confirm the permission names in the IAM permissions reference before creating it.

### GitLab: the endpoints behind the script

Verified in the GitLab documentation on 2026-12-08:

- [List all personal access tokens](https://docs.gitlab.com/api/personal_access_tokens/#list-all-personal-access-tokens): `GET /personal_access_tokens`. For an administrator it returns every token in the instance; for anyone else only their own. Filters include `created_before`, `last_used_before`, `expires_before`, `user_id` and `state` (`active`, `inactive` or `all`; the page dates the `all` value to GitLab 19.6, and `state` on project tokens to 17.2, so check your version). Each token has `id`, `name`, `revoked`, `created_at`, `scopes`, `user_id`, `last_used_at`, `active` and `expires_at`, and the sample shows `expires_at: null` for a token without expiry.
- [List all project access tokens](https://docs.gitlab.com/api/project_access_tokens/#list-all-project-access-tokens): `GET projects/:id/access_tokens`, with the same `state` filter and the same kinds of fields. The API page names no role for this call; the user guide's [Project access tokens](https://docs.gitlab.com/user/project/settings/project_access_tokens/) page lists the Maintainer or Owner role for the project as its prerequisite, so use a token with the Maintainer role for the read token, and test whether the `read_api` scope is enough before you rely on it.
- [List all group access tokens](https://docs.gitlab.com/api/group_access_tokens/#list-all-group-access-tokens): `GET /groups/:id/access_tokens`, with the same `state` filter. The script does not call it; add a collector the same way as the project one if you use group tokens.

```bash
GITLAB_URL="https://gitlab.example.com"   # change
# GITLAB_READ_TOKEN: from the secret manager, never typed into the shell history

# Active personal access tokens created more than 90 days ago (administrator token required;
# GNU date, on macOS use: date -u -v-90d +%Y-%m-%dT%H:%M:%SZ)
curl --fail --silent --show-error --proto '=https' --max-time 30 -K <(printf 'header = "PRIVATE-TOKEN: %s"\n' "${GITLAB_READ_TOKEN}") \
  "${GITLAB_URL}/api/v4/personal_access_tokens?state=active&created_before=$(date -u -d '90 days ago' +%Y-%m-%dT%H:%M:%SZ)&per_page=100" \
  | jq -r '.[] | [.id, .name, .user_id, .created_at, .expires_at, .last_used_at] | @tsv'

# Project access tokens of project 1001, with their expiry
curl --fail --silent --show-error --proto '=https' --max-time 30 -K <(printf 'header = "PRIVATE-TOKEN: %s"\n' "${GITLAB_READ_TOKEN}") \
  "${GITLAB_URL}/api/v4/projects/1001/access_tokens?state=active&per_page=100" \
  | jq -r '.[] | [.id, .name, .created_at, .expires_at, .last_used_at] | @tsv'
```

Listing all personal access tokens needs an administrator token, which you should not put in a general-purpose pipeline. The script collects them only when `COLLECT_GITLAB_PAT=1`; run that part from a protected job owned by the platform team, or by hand each quarter, and use a separate, narrower token for project tokens. The sibling runbook [[compliance/leaver-credential-revocation-devops-tools]] uses the same endpoints to revoke tokens.

### Artifactory and SonarQube (unverified)

For these two I could not read the vendor reference when this note was written. Treat the calls as starting points: run them by hand, read the raw JSON, then adjust the field names before you trust the report.

```bash
ARTIFACTORY_URL="https://artifactory.example.com"   # change
# ART_ADMIN_TOKEN: administrator token from the secret manager

# Unverified: the JFrog "Get Tokens" page lists tokens with token_id, subject, issued_at and optional expiry,
# both as epoch seconds. Confirm the path and fields on your version before use.
curl --fail --silent --show-error --proto '=https' --max-time 30 -K <(printf 'header = "Authorization: Bearer %s"\n' "${ART_ADMIN_TOKEN}") \
  "${ARTIFACTORY_URL}/access/api/v1/tokens" \
  | jq -c '.tokens[] | {
      credential_id: ("artifactory-token:" + .token_id),
      system: "artifactory-token", scope: "", subject: .subject,
      created_at: (.issued_at | todate),
      expires_at: (if .expiry then (.expiry | todate) else null end),
      last_used_at: null, disabled: false }' > artifactory-records.jsonl

SONAR_URL="https://sonar.example.com"   # change
# SONAR_ADMIN_TOKEN: from the secret manager. How SonarQube accepts the token varies by version and is
# unverified here, so try the two forms below and keep the one your server accepts. Inspect the raw output first.

# Form 1, bearer token:
curl --fail --silent --show-error --proto '=https' --max-time 30 -K <(printf 'header = "Authorization: Bearer %s"\n' "${SONAR_ADMIN_TOKEN}") \
  "${SONAR_URL}/api/user_tokens/search?login=jdoe" | jq .

# Form 2, basic authentication with the token as the user name and an empty password
# (the form the sibling leaver runbook uses; -K keeps the token out of the process list):
curl --fail --silent --show-error --proto '=https' --max-time 30 -K <(printf 'user = "%s:"\n' "${SONAR_ADMIN_TOKEN}") \
  "${SONAR_URL}/api/user_tokens/search?login=jdoe" | jq .
```

Both forms were exercised only against a local test server, to confirm which `Authorization` header each sends (`Bearer <token>` and `Basic` of `<token>:`); whether SonarQube accepts either was not checked. The sibling runbook [[compliance/leaver-credential-revocation-devops-tools]] uses the second form and marks it unverified too. For SonarQube, `api/user_tokens/search` is listed for one `login` at a time in that runbook, so you need a list of logins from your own user inventory. Once you know the real field names, map them to the record schema the same way as the Artifactory example and set `EXTRA_RECORDS_FILE=artifactory-records.jsonl` (JSON Lines in the same schema) when you run the script. SonarQube's own documentation says the web services are described on your server; open the Web API page there for the exact response fields.

## Exceptions and ownership

Two small files make the report auditable. Keep both in Git, reviewed by merge request.

```json title="owners.json (credential key to team)"
{
  "ci-deployer@acme-prod.iam.gserviceaccount.com": "team-platform",
  "gcp-secret-version:acme-prod:db-password": "team-payments",
  "gitlab-project-token:1001:deploy-token": "team-payments"
}
```

```json title="exceptions.json"
[
  {
    "credential_id": "gcp-sa-key:acme-prod:legacy-export@acme-prod.iam.gserviceaccount.com:k1",
    "id": "EXC-142",
    "approved": "2026-11-30",
    "until": "2027-01-31"
  }
]
```

An exception names one credential, a ticket, the date it was approved and an end date, and stops counting at 00:00 UTC on the end date. The script enforces the same 90-day maximum as [[compliance/policy-exception-and-waiver-process]]: it ignores an entry whose dates are not real calendar dates (`2027-02-30` is rejected, not rolled over to March), that has no `approved` date, that is approved in the future, whose `until` is not after `approved`, or whose `until` is more than 90 days after `approved` (90 days exactly is accepted). Each ignored entry is logged as `REJECTED exception ...` and its credential is reported as usual, so it still turns the run red and gets an issue. Renewing means a new approval and a new entry, as that note describes, not editing the date. The `90` is the constant `EXCEPTION_MAX_DAYS` in the script; change it only together with that note. The approval route is also there. Pass the files with `OWNERS_FILE` and `EXCEPTIONS_FILE`.

Owner keys are matched in this order: the full `credential_id`, then `system:scope:subject`, then, for service account keys only, the bare service account email. A GitLab token name alone never matches, because whoever creates a token chooses its name and the same name can exist in several projects; a credential that matches nothing stays `unassigned` and shows up in the finding below.

## The scheduled GitLab CI check

Run the check on a schedule, in a dedicated project with restricted access. Create the schedule under **Build > Pipeline schedules**; the schedule owner's permissions are used for the run ([GitLab documentation](https://docs.gitlab.com/ci/pipelines/schedules/)), so make the owner a team account, not a person who may leave. The job runs only for scheduled pipelines through `rules` on `$CI_PIPELINE_SOURCE == "schedule"` ([job rules](https://docs.gitlab.com/ci/jobs/job_rules/)).

Authenticate to Google Cloud with workload identity federation, as in [[architecture/iam-groups-and-ci-workload-identity-federation]], and give the service account only the read role above plus permission to create objects (and nothing else) under the evidence bucket path, for example `roles/storage.objectCreator`. Creating an object does not let it replace or delete an existing one, which is what keeps a retained report from being overwritten.

```bash title="scripts/open-credential-issue.sh"
#!/usr/bin/env bash
# Open one confidential GitLab issue listing over-age credentials. When a confidential one
# created by this token's own user is already open, add the current table to it as a note
# instead of exiting silently. An issue that is not confidential, or was created by anyone
# else, is never written to, even if it carries the label: the table lists credential IDs and
# anyone who may create an issue can add a label. The script warns and opens a new
# confidential issue instead.
set -Eeuo pipefail
trap 'echo "error: line ${LINENO}: ${BASH_COMMAND}" >&2; exit 2' ERR

die() { echo "error: $*" >&2; exit 2; }

REPORT="${1:-credential-report.jsonl}"
LABEL="credential-age"
[[ -n "${GITLAB_URL:-}" ]] || die "GITLAB_URL is required (in GitLab CI, set it to \$CI_SERVER_URL)"
[[ "${GITLAB_URL}" == https://* ]] || die "GITLAB_URL must start with https:// (the token is sent in a header)"
[[ "${CI_PROJECT_ID:-}" =~ ^[0-9]+$ ]] || die "CI_PROJECT_ID is required: run inside GitLab CI"
[[ -n "${ISSUE_TOKEN:-}" ]] || die "ISSUE_TOKEN is required"
[[ "${ISSUE_TOKEN}" =~ ^[A-Za-z0-9._-]+$ ]] || die "ISSUE_TOKEN has characters a GitLab token never contains"
[[ -r "${REPORT}" ]] || die "report file is not readable: ${REPORT}"

gl() { curl --fail --silent --show-error --proto '=https' --max-time 30 -K <(printf 'header = "PRIVATE-TOKEN: %s"\n' "${ISSUE_TOKEN}") "$@"; }
API="${GITLAB_URL}/api/v4/projects/${CI_PROJECT_ID}/issues"

# Who owns this token? Only an issue created by this same user is reused. If the call fails
# (the users API page does not say whether it answers for a project access token), nothing is reused.
own_user="$(trap - ERR; gl "${GITLAB_URL}/api/v4/user" | jq -r '.username // empty')" || own_user=""
if [[ ! "${own_user}" =~ ^[A-Za-z0-9._-]+$ ]]; then
  echo "warning: could not read the user of ISSUE_TOKEN (GET /user); no existing issue will be reused" >&2
  own_user=""
fi

open_issues="$(gl --get --data-urlencode "labels=${LABEL}" --data-urlencode "state=opened" --data-urlencode "per_page=100" "${API}")"
open_iid="$(jq -r --arg own "${own_user}" '[.[] | select(.confidential == true and $own != "" and .author.username == $own)][0].iid // empty' <<<"${open_issues}")"
[[ -z "${open_iid}" || "${open_iid}" =~ ^[0-9]+$ ]] || die "unexpected issue id from GitLab: ${open_iid}"
ignored_count="$(jq -r --arg own "${own_user}" '[.[] | select(.confidential != true or $own == "" or .author.username != $own)] | length' <<<"${open_issues}")"
if [[ "${ignored_count}" =~ ^[1-9][0-9]*$ ]]; then
  echo "warning: ${ignored_count} open ${LABEL} issue(s) are not confidential or were not created by this token's user: ignored, never written to. Review or close them." >&2
fi

# Cells are data: drop control characters and the Unicode line and paragraph separators (so no
# line can start with a quick action such as /close)
# and the characters that end a table cell or open markup, and cap the length.
body="$(jq -r -s --arg pipeline "${CI_PIPELINE_URL:-n/a}" '
  def cell: tostring | .[0:200] | gsub("[\\p{Cc}\\p{Zl}\\p{Zp}]"; " ") | gsub("[|`<>]"; "_");
  [.[] | select(.status == "over_age")] as $over
  | "Pipeline: \($pipeline | cell)\n\n| Credential | Owner | Age (days) | Max (days) |\n| --- | --- | --- | --- |\n"
    + ($over | map("| \(.credential_id | cell) | \(.owner | cell) | \(.age_days | cell) | \(.max_age_days | cell) |") | join("\n"))
    + "\n\nRotate each credential (overlap, then revoke the old one) or record an approved exception."' "${REPORT}")"

if [[ -n "${open_iid}" ]]; then
  gl --request POST --data-urlencode "body=Run of $(date -u +%F)

${body}" "${API}/${open_iid}/notes" >/dev/null
  echo "Open ${LABEL} issue ${open_iid} already exists; added the current table as a note."
  exit 0
fi

gl --request POST \
  --data-urlencode "title=Static credentials over maximum age ($(date -u +%F))" \
  --data-urlencode "labels=${LABEL}" \
  --data-urlencode "confidential=true" \
  --data-urlencode "description=${body}" \
  "${API}" >/dev/null
echo "Confidential issue created."
```

The issue script uses [List all project issues](https://docs.gitlab.com/api/issues/#list-all-project-issues) (`labels`, `state=opened`) to avoid a second issue while one is open, and reads each returned issue's `confidential` and `author.username` fields, and asks `GET /user` which user the token belongs to. It writes only to a confidential issue that this same user created. A non-confidential issue, or one created by anyone else, is ignored with a warning and a new confidential issue is created. The label alone is not trusted, because anyone who may create an issue can add it (the permissions table says a Guest can set labels when creating one), and a marker in the issue text would be just as easy to copy. If the token is replaced by one for a different user, the old issue is no longer reused: close it. If `GET /user` fails, nothing is reused. See [Create an issue](https://docs.gitlab.com/api/issues/#create-an-issue) (`title`, `labels`, `description`) for the create call. It needs a project access token in the masked, protected CI variable `ISSUE_TOKEN`. The [access token scopes](https://docs.gitlab.com/security/tokens/access_token_scopes/) page describes `api` as complete read and write access to the API and `read_api` as read access, so creating the issue needs `api`. The GitLab [permissions table](https://docs.gitlab.com/user/permissions/#project-planning) lists "Create issues" for every project role, and says a Guest can set metadata such as labels only when creating an issue, so the Reporter role is enough to create it. Which roles can see a confidential issue is not something I confirmed: I expect Reporter and above, and newer GitLab versions add a Planner role between Guest and Reporter, so read the permissions table for your version before you pick the role. The API default role for a new project access token is Maintainer (40), so set the role explicitly. The job gets `GITLAB_URL` from the predefined variable `CI_SERVER_URL`, the base URL of the instance; the script adds `/api/v4`, and `CI_API_V4_URL` is the root that already includes it ([Predefined variables](https://docs.gitlab.com/ci/variables/predefined_variables/#predefined-variables)). The issue is created as confidential, because its body lists service account emails, secret names and token IDs; when one the token's user created is already open, the script adds the current table to it as a note so new over-age credentials are not lost. Credential IDs, owners and ages are written into the table with control characters, the Unicode line and paragraph separators (U+2028, U+2029), `|`, backticks and angle brackets replaced, so a hostile name cannot add a row or start a quick action such as `/close`. Adding a note needs the same project role; check the permissions table for your version. That token is itself a static credential: add it to the inventory and give it a short expiry.

```yaml title=".gitlab-ci.yml"
stages:
  - check

credential-age-check:
  stage: check
  image: registry.example.com/platform/ci-tools:1.0.0@sha256:0000000000000000000000000000000000000000000000000000000000000000 # change: your image with bash, gcloud, jq, curl, pinned by tag and digest
  id_tokens:
    GCP_ID_TOKEN:
      aud: "gcp-wif-acme" # must match the provider's allowed audience
  variables:
    GCP_PROJECT_NUMBER: "123456789012" # change: project that hosts the pool
    GCP_WIF_POOL: "gitlab-ci"
    GCP_WIF_PROVIDER: "gitlab-oidc"
    GCP_SERVICE_ACCOUNT: "credential-audit@acme-audit.iam.gserviceaccount.com" # change
    GCP_PROJECTS: "acme-prod acme-stage" # change
    GITLAB_URL: "$CI_SERVER_URL" # used by open-credential-issue.sh; change only if the issue project is on another instance
    # To also scan project access tokens, add GITLAB_PROJECT_IDS: "1001 1002" and a masked, protected CI variable GITLAB_READ_TOKEN.
    MAX_AGE_DAYS: "90" # change: your policy
    EVIDENCE_BUCKET: "acme-audit-evidence" # change: bucket with a retention policy
    OWNERS_FILE: "owners.json"
    EXCEPTIONS_FILE: "exceptions.json"
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
  script:
    - |
      set -Eeuo pipefail
      umask 077
      cred_dir="${CI_BUILDS_DIR}/${CI_JOB_ID}"
      mkdir -p "${cred_dir}"
      printf '%s' "${GCP_ID_TOKEN}" > "${cred_dir}/id_token.jwt"
      gcloud iam workload-identity-pools create-cred-config \
        "projects/${GCP_PROJECT_NUMBER}/locations/global/workloadIdentityPools/${GCP_WIF_POOL}/providers/${GCP_WIF_PROVIDER}" \
        --service-account="${GCP_SERVICE_ACCOUNT}" \
        --credential-source-file="${cred_dir}/id_token.jwt" \
        --credential-source-type=text \
        --output-file="${cred_dir}/cred.json"
      gcloud auth login --cred-file="${cred_dir}/cred.json" --quiet

      rc=0
      ./scripts/credential-age-report.sh || rc=$?
      if [ "${rc}" -gt 1 ]; then exit "${rc}"; fi   # collection error: fail without a misleading report

      day="$(date -u +%Y/%m/%d)"
      # The job ID makes the name unique per attempt: a retried job in the same pipeline must not
      # try to overwrite a retained object.
      name="credential-report-${CI_PIPELINE_ID}-${CI_JOB_ID}.jsonl"
      dest="gs://${EVIDENCE_BUCKET}/credential-rotation/${day}/${name}"
      cp credential-report.jsonl "${name}"
      sha256sum "${name}" | tee "${name}.sha256"
      gcloud storage cp "${name}" "${dest}"
      gcloud storage cp "${name}.sha256" "${dest}.sha256"

      if [ "${rc}" -eq 1 ]; then ./scripts/open-credential-issue.sh credential-report.jsonl; fi
      exit "${rc}"
  after_script:
    - rm -rf "${CI_BUILDS_DIR}/${CI_JOB_ID}"
  artifacts:
    when: always
    expire_in: 30 days
    access: developer # not all: the records name service accounts and token IDs (check the allowed values in your GitLab version)
    paths:
      - credential-report-*.jsonl
      - credential-report-*.jsonl.sha256
```

Behaviour: exit 0 means every credential is inside the limit, and the run is archived. Exit 1 means at least one is over age; the job fails, the report is still archived and one confidential issue is opened (or the open confidential one gets a note with the current table). Exit 2 means a usage or input error (a missing or invalid setting), that the collection itself failed (a `gcloud` or `curl` call returned an error), or that the run found no credentials at all (an empty report is never archived as clean); that must not look like a clean result or an over-age result, so nothing is archived and the job fails. Whether the job should fail the pipeline at all, or only open an issue, is your decision: for a dedicated scheduled project, failing is the better signal because it triggers the pipeline-failure notifications you already watch.

Validate the pipeline before you rely on it:

1. Validate the file with your GitLab project's CI lint before the first run.
2. Run the scheduled pipeline once by hand (**Run** on the schedule) and confirm the object and its `.sha256` appear in the bucket.
3. Lower `MAX_AGE_DAYS` to `1` for one run, confirm exit 1 and one issue, then restore it.
4. Re-run with the same over-age data and confirm no second issue: the open one gets a note instead. Then make a test issue with the label non-confidential, and another confidential one created by a different user, and confirm the script warns, leaves both untouched and creates its own confidential one.
5. Confirm the issue is marked confidential and that a user whose role your version's permissions table says cannot see confidential issues does not see it.

## Evidence retention

The GitLab job artifact expires in 30 days; the bucket copy is the evidence. Keep one report per run for the whole audit period plus your margin, in a bucket with a retention policy and restricted writers, as in [[compliance/audit-evidence-collection-and-retention]]. Store, for each run: the JSONL report, its SHA-256, the pipeline ID in `run_id` (it links a record to its job log), and the issue or exception record for anything that failed.

Alongside the runs, keep what the control needs to be read:

- The policy page with the maximum ages and its approval date.
- The versions of `credential-age-report.sh` and the CI file (Git history is enough).
- The exception register and the approvals for each exception.
- A rotation record for each credential that was over age: when it was rotated or revoked, and by whom, from the issue or the audit log.

Prepare an audit period in one command per step:

```bash
EVIDENCE_BUCKET="acme-audit-evidence"   # change
YEAR="${YEAR:-$(date -u +%Y)}"          # the audit year; set YEAR=2026 to pick another
mkdir -p evidence
gcloud storage cp --recursive "gs://${EVIDENCE_BUCKET}/credential-rotation/${YEAR}" evidence/

# One line per run, oldest first: when, run ID, how many credentials, how many over the limit
find evidence -name 'credential-report-*.jsonl' -print0 | while IFS= read -r -d '' f; do
  jq -r -s '[.[0].checked_at, .[0].run_id, length, (map(select(.status == "over_age")) | length)] | @tsv' "$f"
done | sort

# Verify each file against its digest (on macOS use: shasum -a 256 --check)
find evidence -name '*.sha256' -execdir sha256sum --check --strict {} +
```

`find` exits non-zero when any digest does not match (with `\;` instead of `+` it would exit 0 even then). The bucket's retention policy is what protects the files; the digest only shows that the copy you retrieved is the one that was uploaded. A good result for an auditor is a run history with no gap longer than the schedule interval, and every `over_age` followed within your remediation target by a run where it is gone.

## Pitfalls

- **Keys with no expiry.** A user-managed service account key lives until someone deletes it, and the listing is expected to show an expiry of `9999-12-31` (not confirmed against a live listing; see above). Age is the only check you have, so a missed scheduled run is a gap in the evidence. Alert on a schedule that has not produced a report in more than one interval.
- **Shared tokens.** One token used by several pipelines or teams has no single owner, a fuzzy `last_used_at`, and a rotation that needs everyone at once. Issue one credential per consumer, then the report can name who must act.
- **Rotation that breaks consumers.** Replacing a credential in one place breaks every consumer that still holds the old one. Use overlap: add the new one, move consumers, then disable and finally revoke the old one ([[patterns/secret-rotation-without-downtime]]). Forcing expiry with `iam.serviceAccountKeyExpiryHours` on a live system can switch off workloads (the outage warning is from an excerpt I did not read in full), so use the report first and enforce later. If a key already broke a workload, follow [[runbooks/service-account-key-expiry-recovery]].
- **Projects outside the list.** A hard-coded `GCP_PROJECTS` misses new projects. Generate it from your folder or inventory (for example `gcloud projects list` with a filter on the parent) and fail when the list is empty. Credentials in projects you do not scan are an untested part of the population.
- **Age is not safety.** A fresh credential can still be leaked, over-privileged or unused. This report proves rotation cadence. For a suspected leak use [[runbooks/leaked-credential-rotation]]; for who still has access, [[compliance/access-reviews-gcp-and-gke]] and [[compliance/leaver-credential-revocation-devops-tools]].
- **Rotating the wrong thing.** Secret Manager versions record when the value in Secret Manager changed, not when the database or API accepted it. Check that the target moved too, and that consumers synced through [[patterns/external-secrets-with-secret-manager]].
- **The audit tool is a credential.** The administrator token for personal access tokens, the issue token and the read-only service account all belong in the inventory, with owners and short lifetimes. Keep the report project private and the report artifact and the issue restricted (`artifacts:access`, a confidential issue): the records name service accounts, secret names and token IDs. Say in the retention policy that the evidence bucket writer needs create permission only.
- **Exceptions that never end.** An exception without a date becomes the policy. The script ignores one whose `until` has passed, one with no `approved` date and one that runs more than 90 days past `approved`, and the report shows the credential as over age again.
- **Secrets in the report.** The scripts record IDs and times only. Do not add a `--format` that prints key material, and do not log the `Authorization` or `PRIVATE-TOKEN` header; the scripts pass them through `curl -K` so they stay out of the process list.

## Related

- [[patterns/secret-rotation-without-downtime]]: how to rotate with overlapping validity.
- [[runbooks/leaked-credential-rotation]]: the response when a credential may be exposed.
- [[runbooks/service-account-key-expiry-recovery]]: restore a workload broken by an expired or disabled key.
- [[patterns/external-secrets-with-secret-manager]]: how Secret Manager values reach workloads.
- [[adr/0036-secret-manager-as-secrets-system-of-record]]: why Secret Manager is the system of record.
- [[compliance/leaver-credential-revocation-devops-tools]]: revoke a person's tokens and keys.
- [[compliance/access-reviews-gcp-and-gke]]: the periodic review of who has access.
- [[compliance/audit-evidence-collection-and-retention]]: where and how long to keep the records.
- [[patterns/cloud-kms-key-management]]: rotation of KMS keys, which protect data rather than application secrets.
- [[adr/0026-keyless-ci-auth-with-workload-identity-federation]]: removing keys from CI altogether.

## Sources

- GitLab, [List all personal access tokens](https://docs.gitlab.com/api/personal_access_tokens/#list-all-personal-access-tokens): `GET /personal_access_tokens`, filters and response fields. Read 2026-12-08.
- GitLab, [List all project access tokens](https://docs.gitlab.com/api/project_access_tokens/#list-all-project-access-tokens): `GET projects/:id/access_tokens`, `state` filter and response fields. Read 2026-12-08.
- GitLab, [Rotate a project access token](https://docs.gitlab.com/api/project_access_tokens/#rotate-a-project-access-token) and [rotate a personal access token](https://docs.gitlab.com/api/personal_access_tokens/#rotate-a-personal-access-token): rotation endpoints. Page headings confirmed 2026-12-08.
- GitLab, [List all project issues](https://docs.gitlab.com/api/issues/#list-all-project-issues) and [Create an issue](https://docs.gitlab.com/api/issues/#create-an-issue). Read 2026-12-08; the `author` (`id`, `username`) and `confidential` fields of the response read 2026-12-09.
- GitLab, [Users API](https://docs.gitlab.com/api/users/): the current user (`GET /user`) and its `id` and `username` fields. Read 2026-12-09; the page says nothing about bot users or required scopes.
- GitLab, [Pipeline schedules](https://docs.gitlab.com/ci/pipelines/schedules/): the schedule owner and permissions. Read 2026-12-08.
- GitLab, [Specify when jobs run with rules](https://docs.gitlab.com/ci/jobs/job_rules/): the `$CI_PIPELINE_SOURCE == "schedule"` rule examples. Read 2026-12-08.
- GitLab, [List all group access tokens](https://docs.gitlab.com/api/group_access_tokens/#list-all-group-access-tokens): `GET /groups/:id/access_tokens`. Read 2026-12-08.
- GitLab, [Project access tokens](https://docs.gitlab.com/user/project/settings/project_access_tokens/): the Maintainer or Owner prerequisite. Read 2026-12-08.
- GitLab, [Access token scopes](https://docs.gitlab.com/security/tokens/access_token_scopes/): `api` and `read_api`. Read 2026-12-08.
- GitLab, [Roles and permissions](https://docs.gitlab.com/user/permissions/#project-planning): "Create issues" by role and the footnote on Guest metadata. Read 2026-12-08.
- GitLab, [Predefined CI/CD variables](https://docs.gitlab.com/ci/variables/predefined_variables/#predefined-variables): `CI_SERVER_URL` and `CI_API_V4_URL`. Read 2026-12-08.
- Google Cloud, [`gcloud iam service-accounts keys list`](https://docs.cloud.google.com/sdk/gcloud/reference/iam/service-accounts/keys/list), [`gcloud secrets versions list`](https://docs.cloud.google.com/sdk/gcloud/reference/secrets/versions/list), [`gcloud secrets create`](https://docs.cloud.google.com/sdk/gcloud/reference/secrets/create) (rotation flags) and [`gcloud storage cp`](https://docs.cloud.google.com/sdk/gcloud/reference/storage/cp). Flags checked in local `gcloud` 570.0.0 help, 2026-12-08; the web pages could not be reached from the network this note was written on (see the callout above).
- Google Cloud, [List and get service account keys](https://docs.cloud.google.com/iam/docs/keys-list-get): key listing and the `9999-12-31T23:59:59Z` value (search excerpt).
- Google Cloud, [Restrict IAM service account usage](https://docs.cloud.google.com/organization-policy/restrict-service-accounts): `iam.serviceAccountKeyExpiryHours` (search excerpt). The older `cloud.google.com/organization-policy/restrict-service-accounts` address returned HTTP 404 on 2026-12-08; this is the address the other notes use.
- Google Cloud, [Set up notifications on a secret](https://docs.cloud.google.com/secret-manager/docs/event-notifications): the `SECRET_ROTATE` event (search excerpt).
- JFrog, [Get Tokens](https://docs.jfrog.com/administration/reference/gettokens) (not read in full; search excerpt only).
- SonarSource, [Web API](https://docs.sonarsource.com/sonarqube-server/extension-guide/web-api) and [Managing your tokens](https://docs.sonarsource.com/sonarqube-server/user-guide/managing-tokens) (search excerpt only).
