---
title: Postgres slow queries and CPU saturation triage
description: Tell CPU saturation from lock waits and pool exhaustion, find the top statements with pg_stat_statements, read plans with EXPLAIN (ANALYZE, BUFFERS) safely, spot a plan regression and roll back.
type: runbook
tags:
  - runbooks
  - postgres
  - gcp
  - observability
  - reliability
created: 2026-12-02
modified: 2026-12-02
draft: false
---

The database CPU is high, or queries that used to take milliseconds now take seconds, and the application is slow or timing out. This runbook separates the three look-alike causes (CPU saturation, lock waits and connection pool exhaustion), finds the statements that use the time, reads their plans without making things worse, and covers what to do when a deploy or a statistics change flipped a plan.

> [!info] Scope and verification
> Written for PostgreSQL on Cloud SQL, with notes for self-managed servers. The commands were not run for this note, and the note is not marked `verified`. Extension, flag and metric names differ by PostgreSQL major version and by provider, so check them against the current [Cloud SQL for PostgreSQL documentation](https://cloud.google.com/sql/docs/postgres) and the [PostgreSQL documentation](https://www.postgresql.org/docs/) for the version you run before you change anything.

## When to use

- Cloud SQL CPU utilisation is high for several minutes and request latency has risen with it.
- One endpoint got slow after a deploy, a migration, a bulk load or a `VACUUM`/`ANALYZE`.
- The slow-query log or Query Insights shows a few statements dominating the load.

Use another note when:

- Sessions are waiting on `Lock`: [[postgres-lock-queue-triage]].
- The symptom is "too many connections" or connection errors: [[postgres-connection-pooling-gke]].
- Tables are bloated or autovacuum is behind: [[postgres-autovacuum-health-and-tuning]].
- The database is down or failed over: [[cloud-sql-ha-failover-recovery]].
- The host is slow rather than the database (self-managed): [[linux-performance-triage-with-mpstat-pidstat-sar-and-psi]].

## Preconditions

- Read access to `pg_stat_activity` and `pg_stat_statements` for all roles. On Cloud SQL and other managed services this is normally the `pg_monitor` role; check what your provider grants.
- `psql` through the Cloud SQL Auth Proxy or a private path. The password comes from your secret manager or `~/.pgpass`, never from the command line.
- `pg_stat_statements` enabled. If it is not, step 3 enables it; that is a change, so follow [[production-change-checklist]].
- An incident record if users are affected ([[incident-response]]).

```bash title="variables"
# Change these. The proxy listens on 127.0.0.1; see the Cloud SQL Auth Proxy documentation.
export PGHOST=127.0.0.1
export PGPORT=5432
export PGUSER=incident_readonly      # change: a role with pg_monitor
export PGDATABASE=app                # change: the application database
INSTANCE=orders-primary              # change: the Cloud SQL instance name
PROJECT_ID=my-project                # change: your project ID
```

## Steps

### 1. Classify the load: CPU, locks or connections

```sql
SELECT state, wait_event_type, count(*) AS sessions
FROM pg_stat_activity
WHERE datname = current_database()
  AND pid <> pg_backend_pid()
GROUP BY state, wait_event_type
ORDER BY sessions DESC;
```

Read the result:

| What you see                                       | Meaning                         | Go to                                 |
| -------------------------------------------------- | ------------------------------- | ------------------------------------- |
| Many `active` with a null `wait_event_type`        | Backends are running on CPU     | Step 2                                |
| Many `active` with `wait_event_type = Lock`        | A lock queue, not a CPU problem | [[postgres-lock-queue-triage]]        |
| Many `active` with `IO` or `LWLock` waits          | Storage or internal contention  | Step 2, then check disk and cache hit |
| Many `idle in transaction`                         | Clients hold transactions open  | [[postgres-lock-queue-triage]]        |
| Total sessions near `max_connections`, most `idle` | Pool exhaustion or a leak       | [[postgres-connection-pooling-gke]]   |

A null wait event on an `active` backend means it is not waiting on anything PostgreSQL tracks, so it is using CPU. Compare with the provider's CPU metric (Cloud SQL exposes `cloudsql.googleapis.com/database/cpu/utilization` in Cloud Monitoring; check the current metric list).

### 2. List the longest-running statements right now

```sql
SELECT pid,
       now() - query_start AS running_for,
       state,
       wait_event_type,
       wait_event,
       usename,
       application_name,
       left(regexp_replace(query, '\s+', ' ', 'g'), 120) AS query
FROM pg_stat_activity
WHERE datname = current_database()
  AND state = 'active'
  AND pid <> pg_backend_pid()
ORDER BY running_for DESC
LIMIT 15;
```

A few long statements point to one bad query or one batch job. Hundreds of short ones point to a hot query that is called too often or a plan that became slower. Note the `application_name` and `usename` of the heaviest ones; they identify the caller.

If one session is clearly a runaway (an unbounded report, an unindexed ad hoc query) and its owner agrees, stop only that statement:

```sql
SELECT pg_cancel_backend(12345);   -- change: the pid from the list above
```

`pg_cancel_backend` cancels the current statement and keeps the connection. Do not use `pg_terminate_backend` first; it ends the session and rolls back its transaction. Do not cancel the application's normal queries to "reduce load", because they retry and make it worse.

### 3. Find the top statements by total time

`pg_stat_statements` aggregates per normalised statement. Check that it is installed in the application database:

```sql
SELECT extname, extversion FROM pg_extension WHERE extname = 'pg_stat_statements';
SHOW shared_preload_libraries;
```

If the extension is missing, enable it as a planned change. On Cloud SQL the preload and the flags that control it are managed through database flags; look up the current flag name in the Cloud SQL flags documentation rather than guessing. Then in the database:

```sql
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
```

Now list the statements that consumed the most time. The column names below are those of PostgreSQL 13 and later (`total_exec_time`, `mean_exec_time`); PostgreSQL 12 and earlier use `total_time` and `mean_time`.

```sql
SELECT queryid,
       calls,
       round(total_exec_time::numeric, 1)            AS total_ms,
       round(mean_exec_time::numeric, 2)             AS mean_ms,
       round(stddev_exec_time::numeric, 2)           AS stddev_ms,
       rows,
       round(100.0 * shared_blks_hit
             / nullif(shared_blks_hit + shared_blks_read, 0), 1) AS cache_hit_pct,
       left(regexp_replace(query, '\s+', ' ', 'g'), 100) AS query
FROM pg_stat_statements
WHERE dbid = (SELECT oid FROM pg_database WHERE datname = current_database())
ORDER BY total_exec_time DESC
LIMIT 15;
```

How to read it:

- **High `total_ms`, high `calls`, low `mean_ms`:** a cheap statement called very often. Fix it in the application (batching, caching, N+1), not in the database.
- **High `mean_ms`, moderate `calls`:** an expensive statement. Go to step 4.
- **High `stddev_ms` relative to `mean_ms`:** the statement is sometimes fast and sometimes slow, which suggests different parameter values choosing different plans, or contention.
- **Low `cache_hit_pct`:** the statement reads from storage; check the working set against memory and the indexes in step 4.

The counters are cumulative since the last reset, so a statement that was heavy last week can still rank first. To measure only the incident window, take two snapshots a few minutes apart and subtract, or reset once at the start. Resetting loses history and affects every user of the view, so record that you did it:

```sql
SELECT pg_stat_statements_reset();
```

On Cloud SQL, Query Insights shows the same ranking with the application tags and the time axis already attached (see [[cloud-sql-postgres-platform-architecture]]); use it when it is enabled and use the SQL above when it is not.

### 4. Read the plan without making things worse

`EXPLAIN` shows the plan the planner chooses. `EXPLAIN ANALYZE` actually **executes** the statement. For a `SELECT` that costs the query's normal load. For `INSERT`, `UPDATE`, `DELETE` and anything that calls a function with side effects, it really writes.

> [!warning] ANALYZE runs the statement
> Never run `EXPLAIN ANALYZE` on a write against production without a transaction you will roll back, and prefer a replica or a clone for writes. A rolled-back write still takes locks while it runs, can fire triggers, and consumes sequence values. Use the plain `EXPLAIN` (no `ANALYZE`) when you only need the plan shape.

Take the exact statement text from the application logs or `pg_stat_statements`, with representative parameter values. A plain `EXPLAIN` or `EXPLAIN ANALYZE` of a normalised `$1` placeholder fails in `psql`; substitute real values, or use `PREPARE` with `EXPLAIN EXECUTE`. On PostgreSQL 16 and later, `EXPLAIN (GENERIC_PLAN) <query with $1>` shows the generic plan without values; it cannot be combined with `ANALYZE`, so use real values or `PREPARE` for `ANALYZE` and for older versions (check the current [EXPLAIN documentation](https://www.postgresql.org/docs/current/sql-explain.html)).

For a read:

```sql
SET statement_timeout = '30s';

EXPLAIN (ANALYZE, BUFFERS, VERBOSE, SETTINGS)
SELECT o.id, o.total
FROM orders o
WHERE o.customer_id = 4242
ORDER BY o.created_at DESC
LIMIT 50;
```

The query above is an example. Replace the table, columns and values with those of the statement you are investigating.

For a write, inside a transaction that is always rolled back, and preferably on a replica clone:

```sql
BEGIN;
SET LOCAL statement_timeout = '30s';
SET LOCAL lock_timeout = '2s';

EXPLAIN (ANALYZE, BUFFERS)
UPDATE orders SET status = 'archived' WHERE created_at < now() - interval '2 years';

ROLLBACK;
```

What to look for in the output:

| Signal                                                         | Likely meaning                                                       |
| -------------------------------------------------------------- | -------------------------------------------------------------------- |
| `Seq Scan` on a large table with a selective filter            | Missing or unusable index                                            |
| `rows=` estimate far from `actual rows=` (10x or more)         | Stale or missing statistics, or correlated columns                   |
| `Rows Removed by Filter` very large                            | The index does not match the predicate                               |
| `Sort Method: external merge  Disk:`                           | `work_mem` too small for this sort, or a missing index for the order |
| `Buffers: shared read=` large, `hit=` small                    | Reads from storage, not memory                                       |
| `Nested Loop` with a large `loops=` on an expensive inner node | A join order chosen from a bad row estimate                          |
| `Planning Time` large compared with `Execution Time`           | Many partitions or joins, or a complex view                          |

The `SETTINGS` option (PostgreSQL 12 and later) lists non-default planner settings that affected the plan. Check the [EXPLAIN documentation](https://www.postgresql.org/docs/current/sql-explain.html) for the options your version supports.

### 5. Check whether the plan changed

A deploy or a statistics change can switch a good plan to a bad one without any code change in the query.

```sql
SELECT relname,
       n_live_tup,
       n_dead_tup,
       n_mod_since_analyze,
       last_analyze,
       last_autoanalyze
FROM pg_stat_user_tables
WHERE relname = 'orders'          -- change: the table in the slow plan
;
```

- A very large `n_mod_since_analyze` means the planner is working from old statistics (after a bulk load or delete). `ANALYZE` the table (see below).
- A plan that is slow only for some parameter values is parameter-sensitive. With prepared statements the server can switch to a generic plan after several executions; the `plan_cache_mode` setting (`auto`, `force_custom_plan`, `force_generic_plan`) controls this. Test the effect per role or per session before changing it globally.
- A new index, a dropped index, a changed `work_mem` or `random_page_cost`, or a major version upgrade can also change plans. Compare with the last deploy and migration times.

If you have a plan from before the change (from `auto_explain`, a saved `EXPLAIN` in the ticket or a clone restored from before the change, see [[cloud-sql-point-in-time-recovery]]), compare the two plans node by node.

### 6. Fix, smallest change first

Apply one change at a time and measure after each.

1. **Refresh statistics** (safe, takes a light lock and reads the table):

   ```sql
   ANALYZE VERBOSE orders;   -- change: the table
   ```

   On very wide tables raising the per-column statistics target may be needed (`ALTER TABLE ... ALTER COLUMN ... SET STATISTICS`); check the documentation first.

2. **Add the missing index without blocking writes.** `CREATE INDEX CONCURRENTLY` cannot run inside a transaction block, takes longer, and can fail and leave an `INVALID` index that you must drop:

   ```sql
   SET lock_timeout = '3s';
   CREATE INDEX CONCURRENTLY orders_customer_created_idx
     ON orders (customer_id, created_at DESC);   -- change: table and columns from the plan

   SELECT indexrelid::regclass AS index, indisvalid
   FROM pg_index
   WHERE indrelid = 'orders'::regclass;
   ```

   `IF NOT EXISTS` is left out on purpose. If an earlier attempt was cancelled by `lock_timeout` and left an `INVALID` index with the same name, `IF NOT EXISTS` would skip the build with only a notice and the invalid index would stay. Read the `indisvalid` result: a `false` row means `DROP INDEX CONCURRENTLY orders_customer_created_idx;` and then run the `CREATE` again.

   Index builds add I/O and CPU while the database is already saturated. During an incident, prefer a replica-first test and do the build when CPU has headroom. See [[postgres-expand-contract-migrations]] for running schema changes without an outage.

3. **Change the query or the caller.** Add a `LIMIT`, a covering predicate, pagination, or a cache; roll the application fix out with [[progressive-delivery-argo-rollouts]] or the usual pipeline.

4. **Roll back the deploy** that introduced the slow statement, if the timing matches. This is usually faster than tuning in an incident.

5. **Add capacity** only after the above, and only as a stop-gap: a larger tier gives more CPU but does not fix a statement that scans a table on every request. On Cloud SQL a tier change restarts the instance; check the current documentation and follow [[production-change-checklist]].

Change database flags carefully on Cloud SQL: `gcloud sql instances patch --database-flags` replaces the whole set of flags, so list every flag you want to keep, and some flags need a restart. Read the current set first:

```bash
gcloud sql instances describe "$INSTANCE" --project "$PROJECT_ID" \
  --format="yaml(settings.databaseFlags,settings.tier,state)"
```

## Validation

The incident is resolved when the load is back to baseline and the cause is known, not when CPU drops once.

```sql
-- Repeat step 1 and step 3: no heavy active sessions, the top statement is no longer dominant.
SELECT count(*) FILTER (WHERE state = 'active' AND wait_event_type IS NULL) AS on_cpu,
       count(*) FILTER (WHERE wait_event_type = 'Lock')                      AS lock_waits,
       count(*)                                                              AS total
FROM pg_stat_activity
WHERE datname = current_database() AND pid <> pg_backend_pid();
```

- Cloud SQL CPU utilisation is back to its normal band and stays there for at least one full traffic peak.
- Request latency and error rate of the affected endpoints are back to the [[slo-burn-rate-alerting]] baseline.
- The `EXPLAIN (ANALYZE, BUFFERS)` of the original statement shows the expected scan type, estimates close to actual rows, and a mean time in line with the earlier baseline.
- No `INVALID` index remains: `SELECT indexrelid::regclass FROM pg_index WHERE NOT indisvalid;` returns no rows you created.

## Rollback

| Change                             | Rollback                                                                                                     |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `pg_cancel_backend`                | Cannot be undone; the statement's work is lost. The caller retries or the job is re-run.                     |
| `ANALYZE`                          | No rollback needed; the next autoanalyze recomputes statistics. A plan that got worse after it is a finding. |
| New index                          | `DROP INDEX CONCURRENTLY IF EXISTS orders_customer_created_idx;` (outside a transaction block).              |
| Failed `CREATE INDEX CONCURRENTLY` | Drop the `INVALID` index with `DROP INDEX CONCURRENTLY`, then retry.                                         |
| `pg_stat_statements_reset()`       | Cannot be undone; history is gone. Record the time in the incident.                                          |
| Database flag or tier change       | Re-apply the previous flags listed by `describe` (the full list), or the previous tier. Either can restart.  |
| Application change                 | Roll back the deploy through the normal pipeline.                                                            |

## Troubleshooting

| Symptom                                                 | Cause                                                                                                                                                                                  | Fix                                                                                                                                 |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `relation "pg_stat_statements" does not exist`          | The extension is not created in this database                                                                                                                                          | `CREATE EXTENSION pg_stat_statements;` as a role allowed to; check the preload setting                                              |
| `column "total_exec_time" does not exist`               | PostgreSQL 12 or earlier                                                                                                                                                               | Use `total_time` and `mean_time`; better, plan an upgrade                                                                           |
| `pg_stat_statements` shows nothing for a statement      | Evicted because `pg_stat_statements.max` was reached (check `pg_stat_statements_info.dealloc` on 14+), or the statement runs inside a function and `pg_stat_statements.track` is `top` | Raise `pg_stat_statements.max` or set `track = all` after reading the extension's documentation; use Query Insights or the slow log |
| `EXPLAIN` fails with "there is no parameter $1"         | A normalised placeholder was pasted                                                                                                                                                    | Substitute a real value, or use `PREPARE` and `EXPLAIN EXECUTE`; on 16+ `EXPLAIN (GENERIC_PLAN)` accepts `$n` (not with `ANALYZE`)  |
| CPU stays high after the top statement is fixed         | A second statement was hidden behind it, or traffic grew                                                                                                                               | Repeat step 3 on a fresh window                                                                                                     |
| `CREATE INDEX CONCURRENTLY` waits for a long time       | It waits for older transactions to finish                                                                                                                                              | Find them with `pg_stat_activity` (`xact_start`); see [[postgres-lock-queue-triage]]                                                |
| The query is fast in `psql` and slow in the application | Different parameters, a generic plan, or a different `search_path` or role                                                                                                             | Reproduce with the application's role and parameters; check `plan_cache_mode`                                                       |

## Prevention

- Keep `pg_stat_statements` enabled and graph the top statements, so the incident starts with history rather than a reset counter.
- Enable Query Insights on production Cloud SQL instances and set the application name or tags in the connection so slow queries can be traced to a service.
- Alert on CPU utilisation and on a sustained rise in the mean time of the top statements, following [[alert-and-runbook-standard]].
- Run a migration that adds or drops an index, or loads a lot of data, with a follow-up `ANALYZE` and a before/after `EXPLAIN` in the change record.
- Load-test new queries against production-sized data ([[load-and-performance-testing]]).

## Related

- [[postgres-lock-queue-triage]]: when the sessions are waiting on locks, not on CPU.
- [[postgres-connection-pooling-gke]]: when connections, not statements, are the problem.
- [[postgres-autovacuum-health-and-tuning]]: bloat and stale statistics from vacuum.
- [[postgres-expand-contract-migrations]]: add indexes and columns without an outage.
- [[cloud-sql-postgres-platform-architecture]]: instance settings, Query Insights and alerts.
- [[cloud-sql-point-in-time-recovery]]: a clone from before the change to compare plans.
- [[production-change-checklist]]: for flag, tier and index changes on production.

## Sources

- PostgreSQL documentation, [pg_stat_statements](https://www.postgresql.org/docs/current/pgstatstatements.html), [EXPLAIN](https://www.postgresql.org/docs/current/sql-explain.html), [Monitoring Database Activity](https://www.postgresql.org/docs/current/monitoring-stats.html), [CREATE INDEX](https://www.postgresql.org/docs/current/sql-createindex.html) and [Query Planning settings](https://www.postgresql.org/docs/current/runtime-config-query.html). Not read for this note; check the pages for your major version.
- Google Cloud, Cloud SQL for PostgreSQL: [Query Insights](https://cloud.google.com/sql/docs/postgres/using-query-insights), the supported extensions and the database flags pages. Not read for this note; check the current flag and extension names.
