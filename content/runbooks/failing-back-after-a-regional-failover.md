---
title: Failing back after a regional failover
description: Return production to the original region after a disaster failover, with go and no-go gates, a rebuilt replica, reconciliation of writes made during the outage, a planned switch with a rollback point and post-checks in both regions.
type: runbook
tags:
  - runbooks
  - gcp
  - reliability
  - incident-management
  - postgres
created: 2026-12-02
modified: 2026-12-02
draft: false
---

After a regional failover the standby region is serving production as the primary. That is a stable state, not a finished one: it has fewer replicas, no standby of its own and often a different cost and latency profile. Failing back means returning to the original region, or deciding to stay and rebuild a new standby elsewhere. Failback is its own production change. Promotion is one-way, so the return is a second promotion in the opposite direction, preceded by building a replica and by deciding what to do with writes the old primary accepted but never shipped.

This runbook follows [[disaster-recovery-tiers-rpo-rto]], which describes the failover and says to plan failback as a separate, later change.

> [!info] Scope and verification
> Written for an active-passive design on GCP with a Cloud SQL for PostgreSQL primary and a cross-region replica, GKE clusters built from the same GitOps repository, and a global load balancer. The commands were not run for this note, and the note is not marked `verified`. Cloud SQL replica creation, promotion, reverse replication and any Enterprise Plus switchover feature differ by edition and change over time. Check the current [Cloud SQL replication documentation](https://cloud.google.com/sql/docs/postgres/replication) and the disaster recovery pages before you run a step, and rehearse on a non-production copy first.

> [!warning] Promotion cannot be undone
> `gcloud sql instances promote-replica` detaches a replica from its primary and makes it standalone. You cannot reattach the old primary. Every step that depends on promotion below has a recorded rollback point and a point of no return.

## When to use

- The failover from [[disaster-recovery-tiers-rpo-rto]] has happened, the original region is healthy again (provider status confirmed, not just "it responds"), and the business wants the original layout back.
- You want to decide between failing back and staying in the current region as the new primary, then rebuilding a standby.

Use something else when:

- The zone failed, not the region: [[cloud-sql-ha-failover-recovery]].
- You need to restore data lost by a bad change, not a region loss: [[cloud-sql-point-in-time-recovery]].
- The failover is still in progress: [[incident-response]] and the failover outline in [[disaster-recovery-tiers-rpo-rto]].

## Preconditions

- An incident or change record, an incident commander or change owner, a database owner and a platform engineer ([[production-change-checklist]]; this is a High change).
- The failover timeline: when the replica was promoted, the replication lag recorded at that moment, and the time of the last confirmed write on the old primary.
- Access to both projects or regions, with the roles to create instances and promote replicas.
- A maintenance window and stakeholder communication, because step 6 has a short write freeze.

```bash title="variables"
# Change all of these.
PROJECT_ID=my-project
NEW_PRIMARY=orders-dr-replica      # the promoted instance, serving production now
OLD_PRIMARY=orders-primary         # the original instance, in the recovered region
ORIG_REGION=europe-west1           # the original region
NEW_REPLICA=orders-failback-replica
TIER=db-custom-4-16384             # the tier of NEW_PRIMARY, so it can carry production load
```

Run `gcloud config set project "$PROJECT_ID"` or pass `--project` on each command as below.

## Decision: fail back or stay

Failing back is not always right. Compare:

| Question                                                          | Fail back if                                          | Stay and rebuild a standby if                    |
| ----------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------ |
| Does the original region fit user latency and data residency?     | Yes, and the current region is worse                  | The current region is equal or better            |
| Does the current region have the capacity and quota for the load? | No, or it runs scaled-up at emergency cost            | Yes, steady state                                |
| Is the original region trusted again?                             | Provider post-incident report read and risks accepted | The cause is unclear or repeating                |
| Cost of a failback change against a new standby                   | Failback is cheaper than a permanent move             | A new standby in the old region is the same work |

Either way you must end with a primary and a tested standby in a different region ([[game-day-chaos-gke]] and the rehearsal section of [[disaster-recovery-tiers-rpo-rto]]).

## Go and no-go gates

Do not start step 4 until every gate is green. Record the evidence for each in the change.

| Gate                                                       | How to check                                                    | No-go if                                                      |
| ---------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------- |
| Original region healthy                                    | Provider status page, own synthetic checks in the region        | Open incident or flapping health checks                       |
| Quota and capacity in the original region                  | Compute and Cloud SQL quota pages, a test node pool scale-up    | Quota below what the production tier needs                    |
| Original region cluster matches Git                        | Argo CD shows all applications `Synced` and `Healthy`           | Drift, failed syncs ([[argocd-sync-failure-and-drift]])       |
| Secrets, certificates and DNS valid in the original region | Secret versions readable, certificate not near expiry           | Missing secret or certificate                                 |
| The old primary's unreplicated writes are accounted for    | Step 2 complete and signed off by the data owner                | Unreviewed gap                                                |
| New replica is caught up                                   | Step 3 shows lag at or near zero for a sustained period         | Lag growing or erroring                                       |
| Rollback point exists                                      | Step 5 backup completed                                         | No restorable backup                                          |
| People and window                                          | Owners present, stakeholders told, no conflicting change freeze | Freeze in effect ([[change-freezes-and-maintenance-windows]]) |

## Steps

### 1. Stabilise and freeze the target state

- Keep serving from the current primary. Do not touch it except for reads.
- Freeze unrelated deploys and migrations in both regions.
- **Fence the old primary** (`$OLD_PRIMARY`) now, as soon as its region is reachable. Nothing in the original region may write to it: CronJobs, workers and anything still configured with its endpoint can reconnect and add new divergent rows while you reconcile. Scale writers in the original region to zero or remove the old endpoint from their configuration, then fence the instance itself: revoke the application users' access, or stop it after the backup and clone in step 2 (for example `gcloud sql instances patch "$OLD_PRIMARY" --activation-policy=NEVER`; check the current reference for the flag and what it does to the instance). Stopping is not deleting: keep the instance and its disks.
- Do **not** delete or change the old primary instance, its disks or its backups yet. It holds the only copy of any writes it accepted that were never replicated.

Capture the current state:

```bash
gcloud sql instances describe "$NEW_PRIMARY" --project "$PROJECT_ID" \
  --format="yaml(name,state,region,instanceType,databaseVersion,settings.tier,settings.availabilityType,settings.backupConfiguration)"
gcloud sql instances describe "$OLD_PRIMARY" --project "$PROJECT_ID" \
  --format="yaml(name,state,region,instanceType,databaseVersion)"
```

### 2. Reconcile writes made on the old primary during the outage

Replication is asynchronous, so the old primary may hold transactions that were committed but not shipped before the failure, and the new primary holds everything since the promotion. After promotion the two histories have diverged and cannot be merged by the database.

1. If the old primary is reachable, take a backup and a clone of it before touching anything, then keep it fenced as in step 1 (no application user can write; use a database-level read-only setting or revoked grants for the investigation, or stop it once the clone exists):

   ```bash
   gcloud sql backups create --instance "$OLD_PRIMARY" --project "$PROJECT_ID" \
     --description "pre-failback evidence"
   ```

2. Find what is on the old primary and not on the new one, by business key and time. Use the failover timeline from the preconditions to bound the search. The query below is an example; replace the table, key and timestamp column with your own, and run it against a clone of the old primary, not production traffic paths.

   This example finds inserts only. Updates and deletes made on the old primary after the last replicated point are not visible to a `created_at` filter. To find them you need an `updated_at` or audit column, or a logical comparison by key between the old-primary clone and the new primary.

   ```sql
   -- On the old primary clone: rows created after the last timestamp known to be replicated.
   SELECT id, created_at
   FROM orders                                   -- change: your table
   WHERE created_at > TIMESTAMPTZ '2026-12-02 03:14:00+00'   -- change: last replicated write time, from the incident timeline
   ORDER BY created_at;
   ```

3. For each business table, decide with the data owner: replay the rows into the new primary through the application path (so constraints and side effects run), export them for manual follow-up, or accept the loss. Record counts and the decision per table. Payments, orders and anything with external side effects need an owner's sign-off.

4. Keep the evidence for the post-incident review. The size of this gap is the real data loss of the failover, to compare with the RPO.

If you cannot reach the old primary at all, state that in the record and treat the gap as lost data.

### 3. Build a replica of the current primary in the original region

The new primary has no standby. Create a cross-region replica of it in the original region; this is the instance you will promote at the switch. Do not reuse the old primary instance as a replica: it cannot rejoin as one.

```bash
gcloud sql instances create "$NEW_REPLICA" \
  --project "$PROJECT_ID" \
  --master-instance-name "$NEW_PRIMARY" \
  --region "$ORIG_REGION" \
  --tier "$TIER"
```

Check the current documentation for any further flags your design needs: edition, storage type and size, private networking, encryption key (CMEK) and deletion protection must match what the original primary used, or the replica will not carry production the same way. Prefer creating it from the same Terraform module you use for the standby ([[terraform-module-and-state-layout]]) so it is not hand-built.

Watch it catch up:

```bash
gcloud sql instances describe "$NEW_REPLICA" --project "$PROJECT_ID" \
  --format="yaml(name,state,region,instanceType,masterInstanceName,replicaConfiguration)"
```

Wait for `state: RUNNABLE`. Then read the lag in Cloud Monitoring (the replica lag metric of Cloud SQL, for example `cloudsql.googleapis.com/database/replication/replica_lag`; check the current name) or on the replica itself:

```sql
-- On the replica. Only meaningful while the primary has regular writes.
SELECT now() - pg_last_xact_replay_timestamp() AS replay_delay;
```

On an idle primary this value grows even when the replica is current, so also check the provider metric. The gate is lag at or near zero for a sustained period (decide the number with the data owner, for example five minutes at under a few seconds).

### 4. Prepare the original region for traffic

The cluster in the original region has been a scaled-down standby, or has been idle.

- Argo CD applications `Synced` and `Healthy` from the same Git revision as the serving cluster ([[argocd-sync-failure-and-drift]]).
- Scale workloads to production size and run readiness checks, without sending user traffic.
- Point a **staging** or canary hostname at it and run the synthetic checks and one business transaction in read-only mode.
- Confirm the application can be configured to use the new database endpoint through configuration only (a secret or ConfigMap change), not a rebuild.

### 5. Record the rollback point

Before the write freeze, record in the change:

- The current primary's name, endpoint and time.
- A fresh on-demand backup of the current primary:

  ```bash
  gcloud sql backups create --instance "$NEW_PRIMARY" --project "$PROJECT_ID" \
    --description "pre-failback rollback point"
  gcloud sql backups list --instance "$NEW_PRIMARY" --project "$PROJECT_ID" --limit 3
  ```

- The load balancer and DNS configuration in version control (commit or tag), so reverting is a known diff.
- The **point of no return**: the moment the application writes to the promoted replica in the original region. After that, rolling back to the previous primary loses those writes unless they are replayed.

### 6. Switch: freeze writes, promote, configure, repoint writers, unfreeze, shift traffic

Run this inside the agreed window, with the incident commander or change owner watching.

1. **Freeze writes.** Put the application in maintenance mode or read-only, or scale the writers to zero, as your service design allows. Confirm no active writes:

   ```sql
   SELECT count(*) FROM pg_stat_activity
   WHERE datname = current_database() AND state = 'active' AND pid <> pg_backend_pid()
     AND query !~* '^\s*(select|show)';   -- rough filter; adapt to your workload
   ```

2. **Let the replica catch up.** Confirm lag is zero after the freeze, with the same checks as step 3. Record the time and the lag.

3. **Promote the replica** in the original region (irreversible):

   ```bash
   # IRREVERSIBLE. Run only after the gates are green and the rollback point exists.
   gcloud sql instances promote-replica "$NEW_REPLICA" --project "$PROJECT_ID"
   ```

   Wait for `state: RUNNABLE` and `instanceType: CLOUD_SQL_INSTANCE`:

   ```bash
   gcloud sql instances describe "$NEW_REPLICA" --project "$PROJECT_ID" \
     --format="yaml(name,state,instanceType,region)"
   ```

4. **Apply the production settings to the promoted instance.** Promotion does not carry the primary's backup, point-in-time recovery or HA settings over, so set them before writes resume. Apply them through the same Terraform module where you can ([[terraform-module-and-state-layout]]); the commands below show the settings, and the flag names and which changes restart the instance must be checked in the current [gcloud sql instances patch](https://cloud.google.com/sdk/gcloud/reference/sql/instances/patch) reference:

   ```bash
   # Change: the backup window and the maintenance window to your production values.
   gcloud sql instances patch "$NEW_REPLICA" --project "$PROJECT_ID" \
     --backup-start-time=02:00 \
     --enable-point-in-time-recovery \
     --availability-type=REGIONAL \
     --maintenance-window-day=SUN --maintenance-window-hour=3 \
     --deletion-protection
   ```

   Some of these (availability type, and possibly others, depending on the edition) can restart the instance, so do them now, inside the write freeze, not after traffic returns. Wait for `RUNNABLE` and re-read the settings.

5. **Repoint every writer** at the promoted instance: the workloads in the original region and those in the DR region, by changing the configuration or secret and rolling them ([[helm-release-rollback]] describes reverting a release if the change misbehaves). If a writer in the DR region cannot be repointed, keep it scaled to zero or read-only. Restart pools so connections drain from `$NEW_PRIMARY`, as in [[cloud-sql-ha-failover-recovery]]. Promotion has cut replication, so any writer left on `$NEW_PRIMARY` creates a second diverging history. Before unfreezing, check that `$NEW_PRIMARY` has no write connections:

   ```sql
   -- On $NEW_PRIMARY. Expect zero application sessions with writes in progress.
   SELECT usename, application_name, state, count(*)
   FROM pg_stat_activity
   WHERE datname = current_database() AND pid <> pg_backend_pid()
   GROUP BY 1, 2, 3;
   ```

6. **Lift the write freeze.** Only now, with every writer on the promoted instance. This is the point of no return.

7. **Shift traffic** at the load balancer to the original region, in steps if the design allows (for example 5%, 25%, 100%) with the checks below after each step. This step changes where requests are served, not which database they write to.

8. **Keep `$OLD_PRIMARY` fenced and untouched** (stopped or without write access, not deleted) until the reconciliation and the post-checks are accepted.

### 7. Build the standby again

Failback leaves production with no standby again, because the serving instance in the original region is now standalone. Rebuild a cross-region replica of it in the other region, using the same Terraform as before, and put the failover cluster back on its scaled-down standby profile. Until that replica is healthy you have no DR protection, so do this the same day, and record the date the standby was restored.

A standalone instance cannot become the new standby, so decide explicitly what happens to the two instances that are no longer part of the design: `$NEW_PRIMARY` (the DR instance that served during the outage) and `$OLD_PRIMARY` (the fenced original). Keep both until the step 2 reconciliation is signed off and the rebuilt standby is healthy. Then retire each with a decision recorded in the change: take a final backup, remove deletion protection deliberately, and delete (destructive; confirm the instance name first), or keep it for a stated period for evidence. If you keep one, record who owns it and its cost.

## Validation

Check both regions, not only the one now serving.

Original region (now primary):

- `gcloud sql instances describe "$NEW_REPLICA"` shows `RUNNABLE`, `CLOUD_SQL_INSTANCE`, and the expected tier and availability type (step 6.4 set the last two settings, they are not inherited).
- Synthetic checks and one real business transaction pass end to end ([[synthetic-monitoring-blackbox-and-uptime-checks]]).
- Application error rate, latency and database connections are at baseline, and no pool is still pointing to the old endpoint.
- Writes are landing on the new primary: a test write and read through the normal path succeed.
- Backups and point-in-time recovery are enabled on `$NEW_REPLICA` and a recent automatic or on-demand backup exists on it.

Previous region (now idle or standby):

- No application pods still receive user traffic or write to `$NEW_PRIMARY` (the DR instance that served during the outage); check its connection list shows no application sessions.
- `$NEW_PRIMARY` and `$OLD_PRIMARY` show no writes since the freeze.
- The rebuilt standby replica is `RUNNABLE` and its lag is normal.
- The standby cluster is back to its scaled-down profile with Argo CD `Synced`.

Business:

- The reconciliation from step 2 is complete and signed off.
- The RPO and RTO measured by this failover and failback are recorded against the targets.

## Rollback

| Stage                                              | Rollback                                                                                                                                                                                                           |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Before the switch (steps 1 to 5)                   | Stop. Drop the new replica if it is not wanted: `gcloud sql instances delete "$NEW_REPLICA" --project "$PROJECT_ID"` (destructive; confirm the name first). Production never left the current primary.             |
| After promotion, before writes resume              | Repoint the application to the previous primary (still untouched), unfreeze writes, and shift traffic back. The promoted instance is now standalone; keep it for another attempt or delete it.                     |
| After writes resumed (past the point of no return) | Rolling back loses the writes accepted on the new primary since the switch. Either fix forward, or freeze writes again, export the new writes and replay them to the previous primary. Treat it as a new incident. |
| Traffic shift only                                 | Revert the load balancer configuration to the committed version; the database does not change.                                                                                                                     |

Promotion itself cannot be reversed. A rollback after promotion means pointing the application back at the other instance, or building new replicas and promoting again.

## Troubleshooting

| Symptom                                                 | Cause                                                             | Fix                                                                                                    |
| ------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Replica creation fails or stays in a non-runnable state | Quota, network, CMEK key access or a setting the primary requires | Read the operation error with `gcloud sql operations list --instance "$NEW_REPLICA"`; fix quota or IAM |
| Lag does not drop to zero                               | Large write volume, undersized replica, network limits            | Wait, resize the replica to the same tier as the primary, or schedule the switch later                 |
| `replay_delay` keeps growing but lag metric is zero     | Idle primary; the timestamp only advances with writes             | Use the provider metric, or write a test row on the primary                                            |
| Application still writes to the old endpoint            | Connection pool, cached DNS or a missed config value              | Restart workloads, check the connection string source; see [[cloud-sql-ha-failover-recovery]]          |
| Certificate or secret errors in the original region     | Expired or never copied to that region                            | Fix before the switch; this is a gate, not a mid-switch repair                                         |
| Quota errors on scale-up                                | Quota is per region                                               | Request headroom before the window; this is the reason the gate exists                                 |
| Conflicting rows found during reconciliation            | Both databases accepted writes with the same business key         | Escalate to the data owner; do not auto-merge                                                          |

## Prevention

- Rehearse the failover and the failback together in a non-production copy, timing each step, as in the game day plan of [[disaster-recovery-tiers-rpo-rto]] and [[game-day-chaos-gke]]. The failback drill is what turns the gates above into numbers you trust.
- Put the failback steps, gates and owners in the service's own runbook next to the code.
- Alert on replica lag and on a missing standby, so a period without DR protection does not last unnoticed.
- Keep the standby built from the same Terraform and GitOps source, so a failback does not start with a drift hunt.
- Write down the data owner's rule for reconciliation per table before the incident.

## Related

- [[disaster-recovery-tiers-rpo-rto]]: the tiers, the active-passive design and the failover outline this runbook completes.
- [[cloud-sql-ha-failover-recovery]]: zonal HA failover and reconnecting applications.
- [[cloud-sql-point-in-time-recovery]]: restoring data, which replication does not replace.
- [[backup-architecture-gke-cloud-sql-gcs]]: backups for the rollback point.
- [[production-change-checklist]]: the change process this runbook sits inside.
- [[incident-response]]: roles and communication during the event.
- [[game-day-chaos-gke]]: rehearsal practice.

## Sources

- Google Cloud, [Cloud SQL replication](https://cloud.google.com/sql/docs/postgres/replication) and the pages on cross-region replicas, promoting a replica and disaster recovery for Cloud SQL. Not read for this note; check the current commands, flags and edition-specific features.
- Google Cloud, [gcloud sql instances](https://cloud.google.com/sdk/gcloud/reference/sql/instances) and [gcloud sql backups](https://cloud.google.com/sdk/gcloud/reference/sql/backups) reference. Not read for this note.
