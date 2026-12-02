---
title: "Honeytokens and canary credentials: detect a leaked credential at its first use"
description: Plant decoy GCP service account keys and secrets that have no permissions and alert on any use, so a leak that scanners missed is detected when someone first tries the credential.
type: pattern
tags:
  - patterns
  - security
  - gcp
  - audit
  - incident-management
created: 2026-12-02
modified: 2026-12-02
draft: false
aliases:
  - canary-credentials
---

Secret scanning looks for real credentials in places you thought to scan. It misses a key pasted into a chat export, a laptop backup, a CI cache, a container layer or a former contractor's clone. A honeytoken closes part of that gap from the other side: you plant a credential that has no legitimate user, so **any use of it is a signal** that someone read a place they should not have. This note builds the control for GCP with decoy service account keys and a few other decoy types. It sits between prevention ([[patterns/secret-scanning-pre-commit-and-ci]]) and response ([[runbooks/leaked-credential-rotation]]).

> [!info] Scope and verification
> Written for GCP projects, with an organisation-level log sink. Command flags, audit log field names and the log entries that a denied call produces were written from documentation knowledge and were not run against a project. A decoy is only as good as its alert, so run the test under Validate before you trust any placement. Check the Cloud Audit Logs, Logging and IAM documentation (see Sources) for the current behaviour, and check any vendor canary service against its own documentation, including what it does with the alert metadata it receives.

## What a honeytoken is, and is not

A honeytoken is a credential, or a record that looks like one, with three properties:

1. **No legitimate use.** No pipeline, person or service is supposed to present it. Any use is, by definition, unexpected.
2. **No permissions.** If an attacker uses it, it can do nothing. It is bait, not a trap door into anything real.
3. **A reliable alert.** Use produces a log entry that reaches a human with the context to act.

What it is not: a replacement for scanning or rotation (it detects only after someone tries the credential), a way to identify the attacker, or a control that works against an attacker who never tries the credential.

It also has a blind spot. Only calls against resources in your organisation are logged where your sink can see them. An attacker who tests the key against their own project, or who only mints an access token from it, may produce no entry that your organisation can read. Treat the alert as strong when it fires and silence as weak evidence. A delayed secondary check is the service account key last-authentication information (Policy Analyzer / Activity Analyzer); verify in the current Google Cloud documentation what it records and how late it is, because the Sources below were not read.

| Detection layer                                                                                | Fires when                            | Misses                                                       |
| ---------------------------------------------------------------------------------------------- | ------------------------------------- | ------------------------------------------------------------ |
| Secret scanning ([[patterns/secret-scanning-pre-commit-and-ci]])                               | A known credential shape is committed | Leaks outside the repository; formats with no rule           |
| Anomaly detection on real credentials ([[architecture/threat-detection-and-response-gcp-gke]]) | A real credential behaves oddly       | A thief who stays inside normal behaviour; needs a baseline  |
| **Honeytoken**                                                                                 | Anyone presents the decoy             | A leak where nobody tries the decoy; stolen real credentials |

## Choose the decoy

| Decoy                                              | Where it is planted                                                               | What fires the alert                                                  | Notes                                                                 |
| -------------------------------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Service account key with no roles                  | A file in a repository or a bucket, a CI variable of a decoy project, a wiki page | An API call authenticated as the decoy service account                | Strongest signal for GCP; built below                                 |
| Secret Manager secret that no workload reads       | A project that holds real secrets                                                 | A secret access by anyone, which needs Data Access audit logs enabled | Detects an intruder who lists and reads secrets                       |
| Kubernetes Secret in a namespace nobody deploys to | A cluster with real workloads                                                     | A `get` or `list` of that Secret in the Kubernetes audit log          | Check which Kubernetes API calls your audit configuration records     |
| Decoy file in a repository or share                | Next to real configuration                                                        | Depends on a vendor canary service or a web beacon                    | Third-party service; check what it collects and where it sends alerts |

Start with the service account key. It is the only one here whose use is visible in audit logs you probably already route.

## Design rules

- **Name and description must not give the decoy away.** A service account called `canary-bait` tells an attacker not to use it. Use a plausible name that fits your naming standard ([[standards/gcp-resource-naming-and-labels-standard]]), and keep the real purpose in the inventory only.
- **Grant nothing.** No project roles, no group membership, no impersonation rights. A decoy that can read anything is a vulnerability.
- **Put it in a project of its own**, so a decoy's existence cannot be confused with a real workload and no real resource shares its IAM policy.
- **Keep an inventory.** Every decoy has an owner, a placement, a creation date, an expected alert and a review date. Without it, the first alert is wasted on working out what the credential was.
- **Place it where a real credential would be found by the people you worry about**, not everywhere. A decoy in a repository that scanners read also trips your own scanner; see Troubleshooting.
- **Alert where the logs land.** The audit entry for a call is written in the project, folder or organisation of the **resource the call touches**, not in the project that owns the service account. A decoy used against a victim project does not log in the decoy's own project. The alert has to read from an organisation-level sink.

## Create the decoy service account

The service account has no role bindings. Pin the provider and keep the project ID in a variable.

```hcl title="decoy.tf"
terraform {
  required_version = ">= 1.6"
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 6.0" # change: the provider major version you have reviewed
    }
  }
}

variable "decoy_project_id" {
  type        = string
  description = "Dedicated project that holds decoy identities and nothing else."
  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{4,28}[a-z0-9]$", var.decoy_project_id))
    error_message = "Use a valid GCP project ID."
  }
}

variable "decoy_ticket_ref" {
  type        = string
  description = "Ticket or inventory reference stored as the service account description; reveals nothing about the purpose."
  validation {
    condition     = can(regex("^[A-Z]{2,10}-[0-9]{1,8}$", var.decoy_ticket_ref))
    error_message = "Use a reference such as SEC-1234."
  }
}

variable "decoy_account_id" {
  type        = string
  description = "Plausible account ID that fits the naming standard; must not contain canary, decoy, honey or trap."
  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{4,28}[a-z0-9]$", var.decoy_account_id)) && !can(regex("canary|decoy|honey|trap|bait", var.decoy_account_id))
    error_message = "Use a valid account ID that does not reveal its purpose."
  }
}

resource "google_service_account" "decoy" {
  project      = var.decoy_project_id
  account_id   = var.decoy_account_id
  display_name = "Legacy deploy"
  description  = "Owner: team-platform-security, ref ${var.decoy_ticket_ref}" # change: your owning team
}

output "decoy_email" {
  value = google_service_account.decoy.email
}
```

The display name and description are visible to anyone who can list service accounts in the project, including someone holding the key, so they carry only an owner and a ticket reference. The purpose lives in the inventory and nowhere else. Do **not** create the key in Terraform: `google_service_account_key` stores the private key in state ([[patterns/secrets-out-of-terraform-state]]). Create it with `gcloud` instead.

```bash title="create-decoy-key.sh"
#!/usr/bin/env bash
set -Eeuo pipefail

PROJECT="${1:?usage: create-decoy-key.sh <decoy-project-id> <decoy-sa-email>}"
SA_EMAIL="${2:?usage: create-decoy-key.sh <decoy-project-id> <decoy-sa-email>}"
OUT="$(mktemp -d)/decoy-key.json"
umask 077

# The org policy iam.disableServiceAccountKeyCreation, if enforced, blocks this.
# Grant a narrow exception on the decoy project only and record it with the decoy.
gcloud iam service-accounts keys create "$OUT" \
  --iam-account="$SA_EMAIL" --project="$PROJECT"

echo "Key written to $OUT"
echo "Key ID (record it in the inventory):"
jq -r '.private_key_id' "$OUT"
```

Place the file where the inventory says, then delete the local copy normally. Prefer to write it straight to its placement, or into a RAM-backed directory (a tmpfs such as `/dev/shm` on Linux), so it never reaches disk. Do not rely on `shred -u` or `rm -P`: secure overwrite is not reliable on SSDs, APFS or journaled and copy-on-write filesystems, and `rm -P` is documented as having no effect on current macOS. The real mitigation is that the account has no permissions, plus disabling the key if a copy may remain. The file is a real key for a real account: treat the handling as you would any key, even though the account can do nothing.

If your organisation enforces `iam.disableServiceAccountKeyCreation`, see [[architecture/policy-guardrail-layers-org-to-admission]] for where that constraint lives and keep the exception scoped to the decoy project.

## Route the alert

Create an organisation-level sink that matches only the decoy principal. Replace the organisation ID, project and topic with yours.

```bash title="decoy-sink.sh"
#!/usr/bin/env bash
set -Eeuo pipefail

ORG_ID="${ORG_ID:?set ORG_ID to your organisation ID}"
SEC_PROJECT="${SEC_PROJECT:?set SEC_PROJECT to the security project}"
DECOY_EMAIL="${DECOY_EMAIL:?set DECOY_EMAIL to the decoy service account email}"
TOPIC="honeytoken-hits"

gcloud pubsub topics create "$TOPIC" --project="$SEC_PROJECT"

gcloud logging sinks create honeytoken-hits \
  "pubsub.googleapis.com/projects/${SEC_PROJECT}/topics/${TOPIC}" \
  --organization="$ORG_ID" --include-children \
  --log-filter="protoPayload.authenticationInfo.principalEmail=\"${DECOY_EMAIL}\""

# The sink has its own writer identity. Grant it publish rights on the topic only.
WRITER="$(gcloud logging sinks describe honeytoken-hits --organization="$ORG_ID" --format='value(writerIdentity)')"
gcloud pubsub topics add-iam-policy-binding "$TOPIC" --project="$SEC_PROJECT" \
  --member="$WRITER" --role="roles/pubsub.publisher"
```

From the topic, deliver to the system that pages people, the same way other detections are delivered ([[architecture/alerting-and-paging-pipeline]]). If you already forward the organisation's audit logs to a SIEM ([[patterns/gcp-audit-logs-siem]]), the simpler option is one SIEM rule on the same principal, owned and reviewed like the rest. The decoy alert should be **page-worthy**: the volume is close to zero, and a hit is rarely benign.

A useful filter for the SIEM rule or a log query:

```text title="Any call authenticated as the decoy"
protoPayload.authenticationInfo.principalEmail="<decoy-sa-email>"
```

The audit entry also records the caller address and user agent (`protoPayload.requestMetadata.callerIp` and `callerSuppliedUserAgent`) and, for key-based calls, the key used (`protoPayload.authenticationInfo.serviceAccountKeyName`). Check the field names against a real entry from the Validate step. The key name tells you **which placement leaked**, which is the main reason to make one key per placement.

## Validate

Test every placement before you rely on it, from a sandbox with a throwaway Cloud SDK configuration so that your own `gcloud` login is untouched.

```bash title="test-decoy.sh"
#!/usr/bin/env bash
set -Eeuo pipefail

KEY_FILE="${1:?usage: test-decoy.sh <decoy-key.json> <sandbox-project>}"
SANDBOX="${2:?usage: test-decoy.sh <decoy-key.json> <sandbox-project>}"
export CLOUDSDK_CONFIG="$(mktemp -d)"   # isolated gcloud config, deleted below
trap 'rm -rf "$CLOUDSDK_CONFIG"' EXIT

gcloud auth activate-service-account --key-file="$KEY_FILE"

# Expect PERMISSION_DENIED. The point is the log entry, not the result.
gcloud projects describe "$SANDBOX" || true
gcloud iam service-accounts create "honeytoken-test-$(date +%s)" --project="$SANDBOX" || true
```

Then check what was logged, and how long it took to arrive. Query the sandbox project, with your own credentials and `SANDBOX` set to the same project ID: the test calls are audited in that project, and `--organization` does not search child project audit logs. An organization-level query works only if you configured a centralized org log bucket or view that collects them:

```bash
gcloud logging read \
  'protoPayload.authenticationInfo.principalEmail="<decoy-sa-email>"' \
  --project="$SANDBOX" --freshness=15m --limit=10 \
  --format='table(timestamp,protoPayload.methodName,protoPayload.status.code,protoPayload.requestMetadata.callerIp)'
```

Expected: at least one entry in the sandbox project and a message on the Pub/Sub topic (`gcloud pubsub subscriptions pull` on a test subscription) within minutes, and a page reaching the on-call engineer.

**If no entry appears, the detection does not work as designed.** Whether a denied call is logged depends on the call: administrative changes are recorded in Admin Activity logs, while reads are recorded only where Data Access logs are enabled for that service. Try a call from each class, and enable Data Access audit logs for the services where you need visibility (the cost and volume trade-offs are in [[architecture/threat-detection-and-response-gcp-gke]]). Record in the inventory which kinds of call the decoy is known to catch. Repeat the test after any change to the logging configuration and at least quarterly.

## Operate

1. **Inventory.** One row per decoy: owner, key ID, placement, creation date, expected alert, last test, next review. Keep it in a private repository with restricted access; anyone who can read it knows which credentials to ignore.
2. **Respond.** A hit means someone read a place they should not have, and now holds a credential from it. Use [[runbooks/runtime-detection-alert-response]] as the pattern for triage and [[runbooks/incident-response]] for the process. The first questions: which key (which placement), from which address, and what else lives at that placement. **Every real credential in the same place is exposed**; rotate those with [[runbooks/leaked-credential-rotation]].
3. **Rotate decoys on a schedule** and after a hit, so that you can tell a new leak from the old one. Disable the old key rather than deleting it until the investigation closes.
4. **Review quarterly:** remove placements nobody can justify, check that the alert still fires, and check that the people on call know what the alert means.

## Troubleshooting

| Symptom                                         | Likely cause                                                                                        | Fix                                                                                                          |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| The test call fails and no log entry is found   | The call class is not logged (Data Access logs off), or the sink filter or writer identity is wrong | Try an administrative call, enable the log type, check `gcloud logging sinks describe` and topic permissions |
| Alerts fire every night from one address        | A secret scanner that **verifies** credentials by calling the API found the key                     | Allowlist the scanner's egress range for this alert only, or accept it as an inventory check                 |
| Your own pipeline's secret scan flags the decoy | The decoy has the shape of a real key                                                               | Allowlist its fingerprint, not its path, in the scanner configuration, with a comment                        |
| The key cannot be created                       | `iam.disableServiceAccountKeyCreation` is enforced                                                  | Scoped exception on the decoy project; see the guardrail note above                                          |
| Alert arrives with no source address            | The call was made through a service that proxies it                                                 | Use the key name and timestamp, and check the other logs for that window                                     |
| The sink exists but nothing is published        | The writer identity has no `roles/pubsub.publisher` on the topic                                    | Re-run the IAM binding; check sink errors in Logging                                                         |

## Rollback

Everything here is additive and reversible without touching real workloads.

```bash
# Stop the decoy from working, keep the evidence of what it was
gcloud iam service-accounts keys disable <key-id> --iam-account=<decoy-sa-email>

# Remove the routing
gcloud logging sinks delete honeytoken-hits --organization=<org-id>

# Remove the identity (after the inventory entry is closed)
gcloud iam service-accounts delete <decoy-sa-email> --project=<decoy-project-id>
```

Disabling a key is reversible with `keys enable`; deleting a key or an account is not (an account can be undeleted only for a limited window, check the current documentation). Delete only after the investigation is closed.

## Pitfalls

- **A decoy with permissions.** The bait becomes an entry point. Verify with `gcloud projects get-iam-policy` and `gcloud iam service-accounts get-iam-policy` that nothing is bound.
- **One key everywhere.** You learn that a leak happened, not which one. Use one key per placement.
- **Alerts to a shared channel.** A near-zero-volume, high-value alert needs a named responder, not a feed.
- **Never testing.** An untested decoy is an assumption, the same as an untested detection.
- **Treating a hit as proof of a breach in the decoy's project.** It proves the placement leaked; the incident is wherever the credential was found.
- **Publishing the inventory.** It lists exactly which credentials not to use.

## Related

- [[patterns/secret-scanning-pre-commit-and-ci]]: the prevention layer, and the allowlist that the decoy will need.
- [[runbooks/leaked-credential-rotation]]: what to do with the real credentials at a leaked placement.
- [[architecture/threat-detection-and-response-gcp-gke]]: the detection pipeline this feeds, and its test discipline.
- [[runbooks/runtime-detection-alert-response]]: a triage shape for a high-signal alert.
- [[patterns/secrets-out-of-terraform-state]]: why the key is not created in Terraform.
- [[architecture/secrets-architecture-gcp-and-gke]]: where real secrets live.
- [[architecture/attack-detection-coverage-matrix]]: how to record which techniques a decoy covers.

## Sources

- Google Cloud, Cloud Audit Logs: which log types exist, which are enabled by default, and what denied requests produce. Not read for this note.
- Google Cloud, Logging query language and routing with sinks (`gcloud logging sinks create`). Not read for this note.
- Google Cloud, IAM service account keys and the `iam.disableServiceAccountKeyCreation` constraint. Not read for this note.
- MITRE ATT&CK, Credentials In Files (T1552.001), for the technique a planted key is meant to catch; checked in the Enterprise ATT&CK 20.1 data.
- Any vendor canary token service: read its documentation and data handling terms before use.
