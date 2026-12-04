---
title: "Career 21: Rehearsing a zero-downtime schema migration"
description: "Rehearse an expand and contract Postgres change under live writes, measure lock waits, time each rollback and write a go or no-go report."
type: guide
tags:
  - learning
  - postgres
  - reliability
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 5 h | You need: [[learn/writing-a-safe-change-plan|Career 09: Writing a safe change plan for a production change]] and [[learn/running-and-debugging-containers|Containers 02: Running, inspecting and debugging containers]] | Lab: Lab A with Docker (a local `postgres:17-alpine` container, a rehearsal copy only); no cloud resources

> [!info] What was run, and what only read
> SQL and lock behaviour follow the PostgreSQL 17 documentation. The commands were not run for this page, and every output, timing and row count is illustrative; the 40-second index rollback in the story is the story's own number, not a measurement. `pgbench` is expected to be in the official image, but check with `docker exec mig-lab pgbench --version` once the container exists. This lesson uses Docker only, so there is no `kubectl` or `helm` here and the `kind-lab` context rule does not apply. Not verified: how long `DROP INDEX CONCURRENTLY` waits in your situation, how your pooler treats session settings, and what your replicas do under a backfill. Check the manual pages in Sources for the version you run.

> [!warning] Rehearsal copy only
> Never point these commands at a shared or production database. The lab container publishes its port on `127.0.0.1` only and uses a password generated for this run. Keep it that way, and do not reuse the password anywhere.

A rehearsal is evidence about one thing: what this sequence of statements does to a database of this shape, under this load, on the day you ran it. It shows which statements take which locks, how long each step takes at a given row count, what each rollback costs and whether your own scripts behave when something blocks them. It cannot show what production will do, because production has things the copy lacks: a replica, a pooler, a report somebody started an hour ago. Most of the craft is deciding which differences matter, writing them down, and refusing to read a green rehearsal as a guarantee.

The team in this lesson learned that the slow way (an invented schema and an invented team). They needed to replace `orders.status`, a text column holding values such as `paid` and `shipped`, with `orders.status_code`, a `smallint`, so that a reporting service could index and join on something compact. The first attempt was one migration file: add the column, backfill it with a single `UPDATE`, build the index, drop the old column, all inside the transaction their tool opens by default. They ran it against a development database holding a handful of rows, it finished in well under a second, and it went out in the afternoon with the rest of a release.

In production the `ALTER TABLE` queued behind a reporting transaction that had been open for a long time. Nothing was wrong with the report; it was a long read. But the `ALTER` needed the strongest lock on the table, so it waited, and every insert and update behind it waited too. The order service's connections filled with sessions queued behind that lock, health checks that touched the table began failing, and checkout looked down until somebody found the blocker and cancelled the `ALTER`. On a quiet table the statement would have taken milliseconds.

There had been no rehearsal to fail. One run against a near-empty database proves the SQL parses and says nothing about locks, volume or time. The team agreed that the second attempt would be rehearsed under write load and judged by what the rehearsal measured, not by whether it finished. This lesson follows that attempt and then has you repeat its rehearsal on your own machine.

## What you will learn

- What a rehearsal is evidence of, what it cannot show, and how to write the gap down instead of hiding it.
- How the lock queue turns a quick `ALTER` into a table-wide stall, and how `lock_timeout` with a bounded retry contains it.
- How to split `status` to `status_code` into expand, index, backfill, switch and contract, and what each step costs to undo.
- How to run that sequence under write load in a throwaway container, and read lock waits, latency and rollback times from it.
- How to turn the numbers into a go or no-go report that names what the rehearsal could not show.

## Why a quick ALTER can stop a table

Almost every `ALTER TABLE` takes an `ACCESS EXCLUSIVE` lock, the strongest mode, which conflicts with every other mode including the `ACCESS SHARE` that a plain `SELECT` takes. The Explicit Locking page of the manual has the conflict table. On its own the lock is tolerable: adding a nullable column with no default only changes the catalogue, so the lock is held for milliseconds.

The trouble is how a lock is acquired. A request that cannot be granted waits in a queue, and a request that arrives later is not allowed to jump ahead of a waiting request it conflicts with. Follow the sequence. A long transaction reads `orders`, which holds `ACCESS SHARE` until the transaction ends. The `ALTER` asks for `ACCESS EXCLUSIVE`, cannot have it, and waits. The next insert asks for `ROW EXCLUSIVE`. That mode does not conflict with the reader's `ACCESS SHARE`, so alone it would go straight through, but it does conflict with the `ALTER`'s waiting request, so it queues behind it. Within seconds every writer, and every reader that arrives after the `ALTER`, is in the line, and the connection pool fills with sessions doing no work. The `ALTER` is not slow. It is waiting, and it is taking the table with it.

[[experiences/postgres-lock-queue-lab|The lock queue lab case]] reproduced exactly this chain with three sessions and measured which cancellation clears it, and [[runbooks/postgres-lock-queue-triage]] is the procedure for a live one. Exercise 5 repeats the chain under write load so you can watch the throughput line go flat.

### Timeouts set per session

Two settings contain the damage, and they bound different things. `lock_timeout` aborts a statement that has waited longer than the given time for a lock, and it can only fire during a lock wait. `statement_timeout` aborts a statement that has run longer than the given time, whether waiting or working. For a catalogue change you want the first short. This lesson uses two seconds, on the reasoning that a stalled write should recover before its caller's own timeout expires, so the right value sits below your application's request timeout and you should look that number up rather than copy mine. For `CREATE INDEX CONCURRENTLY` you want `statement_timeout` generous or off, because the build is legitimately long.

Set both with `SET` in the migration's own session, not as a role or database default, which would change every other session that role opens. The price is that a per-session setting only helps while the statement runs on that session. A pooler in transaction mode can hand your next statement a different server connection, and then the `SET` is a comfortable lie. [[patterns/postgres-connection-pooling-gke]] is the place to start on that. Migrations belong on a direct connection, and the retry wrapper in exercise 6 prints the effective `lock_timeout` from the same connection that runs the statement, for exactly this reason.

A `lock_timeout` failure is not a failed migration. It is the safety doing its job, and the response is a pause and another attempt, up to a limit, then a human looking for the long transaction. The limit matters: an unbounded loop against a table that a nightly job holds for an hour is a different outage, a slow and polite one.

## Splitting one change into phases

[[patterns/postgres-expand-contract-migrations]] explains the three phases and the release ordering rule, and this lesson does not repeat them. It adds the measuring. The change maps `new`, `paid`, `shipped` and `cancelled` to 1, 2, 3 and 4 in a new column, and each step is something you time and know how to undo.

### Expand

`ALTER TABLE orders ADD COLUMN status_code smallint` with no default and no `NOT NULL` is a catalogue change. Its cost is the wait for the lock, so it runs under `lock_timeout` with retries. Its rollback is `DROP COLUMN`, which needs the same lock and the same wrapper, and takes about as long. Check first for code that does `INSERT INTO orders VALUES (...)` without a column list, or reads `SELECT *` by position: it will notice a new column even though the change is nominally backward compatible.

### The index

`CREATE INDEX CONCURRENTLY` builds without blocking writes, at the price of more work, a longer build and a wait for transactions open when it started. It cannot run inside a transaction block, so a tool that wraps every file in one will refuse it. If it fails or is cancelled it can leave an invalid index, which the manual says is ignored by queries but still costs update overhead. Check `pg_index.indisvalid`, drop the leftover and build again. The rollback is `DROP INDEX CONCURRENTLY`, which also cannot run in a transaction block and, as I read the DROP INDEX page, waits for transactions that might still use the index; check that page for your version before you quote a time. The index rollback is rarely needed to restore service, because an unused index is harmless to old code. Dropping it is tidying.

### Backfill

A single `UPDATE` over every row is one transaction: row locks held to the end, a burst of write-ahead log, a pile of dead row versions and a replica that falls behind. Use batches that each commit, with a pause, in a loop that is bounded and restartable because it only touches rows where `status_code IS NULL`. Two preconditions. The release that writes both columns must be live first, or new rows keep arriving unfilled and the loop never finishes. And updating an indexed column writes index entries too, so the backfill pays for the previous step's index and autovacuum has to keep up; [[patterns/postgres-autovacuum-health-and-tuning]] covers what that looks like. The rollback is to stop the loop. A partly filled column harms nobody, and undoing it costs about what filling it cost.

### Switch

Reads move to `status_code`. Before the release that stops writing the old column, relax `NOT NULL` on `status`, or that release's inserts fail. It is a catalogue change with the same lock and the same wrapper. Its reverse is not cheap, because `SET NOT NULL` scans the table under a strong lock, so the rollback you plan on is the code going back one release to the version that still writes both columns. A constraint on `status_code` itself can be added the careful way described in the pattern note; the lab skips it.

### Contract

`ALTER TABLE orders DROP COLUMN status` is quick, because the manual describes it as making the column invisible rather than rewriting the table, and it does not return the space at once. It needs the same lock and wrapper, and it is the only step with no cheap way back.

> [!danger] The contract step is the point of no return
> After `DROP COLUMN` the way back is a restore. Take the dump, time a restore into a scratch database and write the number in the report before you decide. It is a lower bound, because a real recovery also has to carry the column back into the live table.

| Phase    | Rollback                                  | What to time in the rehearsal                          |
| -------- | ----------------------------------------- | ------------------------------------------------------ |
| Expand   | `DROP COLUMN` under the same wrapper      | Lock wait, and the apply and drop times                |
| Index    | `DROP INDEX CONCURRENTLY`, or leave it    | Build time under load, and the drop time with a reader |
| Backfill | Stop the loop; refill or leave as is      | Batches per minute, WAL volume, worst latency          |
| Switch   | Code back one release, constraint stays   | Latency before and after the read path moves           |
| Contract | Restore from a dump or point-in-time copy | Dump time, restore time, lock wait during the drop     |

## What a rehearsal cannot show

Data volume and distribution come first. Build time, backfill duration and restore time grow with row count, though not in a straight line, because caches and disk behaviour change once the table stops fitting in memory. Skew matters as much as size. If most orders are `paid`, a query on `status_code = 2` and one on `status_code = 4` can get different plans, and a rehearsal seeded with an even spread shows neither. Seed with the shape you measured on production, say when you measured it, and say that the copy is smaller.

Plans are the quiet gap. A new index can change the plan of a query unrelated to your change, because the planner has another option. Compare `EXPLAIN` output for the handful of queries that matter, on a copy with production-like statistics, before and after.

A single container has no replica, so you cannot observe lag, only a proxy: how much write-ahead log the backfill generated. The lag columns in `pg_stat_replication` on the real primary are the thing itself, and the production backfill script should read them. Autovacuum is only partly reproduced too. A worker already running on the table when your `ALTER` arrives is one more lock holder; ordinary autovacuum normally yields to a conflicting request and one running to prevent wraparound does not, which the autovacuum documentation for your version will confirm.

Poolers change the semantics of session settings, and rehearsals leave them out because they are tedious to set up. Other workloads are the last gap and the most embarrassing: nobody puts the nightly export into the rehearsal, and the nightly export is the transaction that will hold the lock.

You cannot close these gaps from a laptop, so close the cheap ones by reading production, and record the rest. A read-only query for old transactions costs nothing and is better evidence about the long reader than any rehearsal. For the others, the report has a "Differences from production" section with what each gap could do and what you will watch on the day. A rehearsal that lists its blind spots is more useful than one that does not, because the reviewer can argue with the list.

## Choices the team argued over

### Batch size against duration

Large batches finish sooner, but each writes a burst of log and leaves a replica less time to breathe. Small batches with pauses keep latency and lag smooth and stretch the job over more hours or days, during which you carry partial state and a dual-writing application. People burnt by lag choose small and slow. People burnt by a migration left half-done for a fortnight choose faster and watch closely. Measure a few sizes in the rehearsal, pick one with headroom, and throttle on the thing that hurts, replica lag, rather than on a guess about seconds.

### Plain SQL against online schema-change tooling

Tools that copy a table in the background and swap it in exist for Postgres, and some teams use them for every large change. Others use plain statements in phases. Neither is wrong.

| Question              | Plain SQL in phases                                | Copy-and-swap tooling                               |
| --------------------- | -------------------------------------------------- | --------------------------------------------------- |
| What you can see      | Every statement and every lock, in your own script | A tool's state machine, which you must learn        |
| Moving parts          | Your scripts and your application release order    | Extra triggers or replication, and a final swap     |
| Lock behaviour        | Brief strong locks you control with timeouts       | A brief strong lock at the swap, so still a timeout |
| What you rehearse     | Each phase and each rollback                       | The tool itself, its failure and cancel paths       |
| Fits a column rewrite | Needs the expand and contract choreography         | Can hide the choreography, at a cost in disk space  |

I lean to plain SQL for a change that already fits the phases, because the rehearsal then teaches the team what the lock queue does and a tool would hide it. I would reach for tooling when the change is a rewrite that cannot be phased, such as changing the type of a very large column in place. Check each tool's documentation for your Postgres version before relying on its claims.

### Index before or after the backfill

The pattern note builds the index after, since there is no sense indexing a mostly empty column. Building before, as this lesson does, lets you time the index rollback early and shows what an extra index costs the backfill. Either works; the rehearsal tells you where the cost lands for your table.

### How long contract waits

Some teams wait a release cycle after the last code that reads the old column, so a rollback never lands on a schema without it. Others wait less, because a dual write has a cost and every extra week is a week for somebody to add a reader. My rule is to wait for the longest scheduled job that touches the table, whatever the calendar says. A monthly report nobody remembers is the usual surprise, and query logs, where you keep them, are better evidence than memory.

## The second attempt, day by day

None of the figures in this account were measured, and none is a recommendation of a particular value; the 40 seconds is simply the number the story turns on.

### Days 0 to 2: building something worth running

The lead restored the schema of `orders` into a container, seeded it with fewer rows than production but with the skew in `status` that they had counted on the primary, and wrote a load script that did what the order service did most: insert an order and update a status. They added neither a pooler nor a replica. Both went into "Differences from production" on the first day, and nobody argued with the list, which should have worried them more than it did.

### Day 3: the window against the timeout

The first fork was when to run the `ALTER`. One camp wanted the low-traffic window in the small hours, on the theory that fewer writes meant a smaller blast radius. The other wanted any ordinary hour, with a two-second `lock_timeout` and a few retries.

The rehearsal settled most of it. They ran the original bad shape under load: a transaction with a read left open, then the `ALTER` with no timeout. Throughput fell to zero and stayed there as long as the reader stayed open, whatever the write volume had been. A quiet hour would only change how many callers noticed. The window also had a cost they had not counted: the nightly export, the one long reader they knew about, ran in the quiet hours, so the window lined the `ALTER` up directly behind it. (The export also had a habit of overrunning its slot, which comes back on day 8.)

They chose the timeout and the retry, with a read-only pre-check that listed old transactions and printed a warning without stopping anything. The cost was accepted openly: a failed attempt still stalls writes for up to the timeout, retries show as noise on dashboards, and somebody has to be at the keyboard to read the pre-check. They kept a window for the contract step only, because a one-way change deserves an awake person and a quiet system. The window camp did not change its mind and said so in the review. Its point, that a timeout protects you from the stall and not from the surprise, was fair.

### Day 4: the index and the number that failed the budget

They ran expand, built the index, cancelled one build on purpose and timed every rollback. The cancelled build left an invalid index, which was the point, and the plan gained a step: check `indisvalid`, drop the leftover, rebuild. The expand rollback took a moment. `DROP INDEX CONCURRENTLY` took about 40 seconds, because the rehearsal had a long reader open on purpose and the drop waited for it. The plan's budget for a single rollback step was shorter than that.

### Day 5: backfill speed against replica lag

The second fork was the backfill rate. In the rehearsal the largest batches with no pause finished soonest, pushed the most log in the least time, and raised latency on the load script visibly. With the index already in place the backfill was also heavier than they had assumed, and with no replica in the lab the lag they feared could only be inferred from log volume.

They took two decisions. The index moved after the backfill for production, because the rehearsal had shown what it added to every batch. And the backfill would throttle on the lag the primary reported for the replica serving the reporting service, sleeping longer as it grew. A fixed small batch and pause was simpler and testable in the lab, and one engineer argued for it on those grounds. The adaptive loop could not be rehearsed without a replica, and that went into the report as untested.

### Day 6: go or no-go on 40 seconds

Read strictly, the budget said no-go. Two things made the number less alarming once it was read properly. The wait was the remaining life of a long reader that the rehearsal had placed there, so it measured the test, not the index. And `DROP INDEX CONCURRENTLY` does not block writes while it waits, so the effect on callers was none. Beyond that, the index was never part of recovering the service: if the phase went wrong, the plan was to leave the index in place and stop using it.

They decided to go. They amended the plan so that a rollback budget meant a step's effect on callers rather than its duration, recorded the 40 seconds as an exception with the reasoning beside it, and kept the number in the report. One participant stayed uneasy, because the amendment came after the number, which is how budgets quietly stop meaning anything. The others agreed, and agreed that someone outside the team should review the amendment before it became a standard.

### Day 8 onward: production

The expand step ran at an ordinary hour. The first attempt hit the two-second timeout because the export, which had overrun its slot into working hours, still held the table, the loop paused, and the second attempt went through once it finished. Order latency showed a brief bump, as predicted, and nobody was paged.

Three things went wrong, and the rehearsal had put something in place to catch each. The migration job had been given the application's pooled connection string, and the wrapper printed an effective `lock_timeout` of zero. The checklist said not to proceed unless the line showed two seconds, so the on-call engineer stopped and switched to the direct connection. Without that line the first attempt would have reproduced the original incident. Then the index build, now after the backfill, was cancelled by the deploy job's own time limit and left an invalid index. The rehearsal had cancelled one on purpose, so the `indisvalid` check already existed, and a longer-lived job rebuilt it. Last, the reporting team saw stale numbers during the backfill before the lag alert fired, because the alert threshold had been chosen with no thought for how stale a dashboard could get before a person noticed. The throttle worked; its target was too generous.

They waited until the longest scheduled job had run once without touching the old column, then ran the contract step in the window, with the dump already taken and the rehearsal's restore time written on the plan under the words "at least".

### What would change on a third try

They would put a pooler, even a minimal one, in front of the rehearsal database, so the migration tool's connection string is the one the rehearsal used. They would measure replica lag in a staging environment that has a replica, not infer it. They would write rollback budgets in terms of effect on callers from the start. And they would tell the reporting team before the backfill began, which costs a message.

## How a lock queue announces itself

The earliest sign of a lock queue is a growing count of sessions with `wait_event_type = 'Lock'`, with an old or `idle in transaction` session at the head of the chain. The second is the connection pool's wait time rising while database CPU stays flat, because the sessions are waiting, not working. A lock chain looks like a performance problem from the application and like nothing at all from the CPU graph.

After a failed concurrent build an invalid index sits in `pg_index` and raises no error, which is why the check is a step and not an intention. During a backfill, watch the batch rate: batches slowing while load stays flat suggest dead tuples and an autovacuum that cannot keep up, or lock waits you have not looked at. If the count of null `status_code` rows stops falling, a writer is not dual-writing, perhaps an admin script, a batch job or an old Pod. After the switch, errors from old code are the loud version of the same problem, and a position-dependent `INSERT` is the usual cause. Replica lag is the slow one, and shows up first as somebody else's stale data. If the rehearsal fails to reproduce the lock queue you expected, treat that as information about the rehearsal, not good news about the change.

## When I would not do this

For a small table, or a catalogue-only change on a table with short transactions, a rehearsal this size is ceremony. A `lock_timeout`, a retry and a pre-check are enough. The full rehearsal pays when the table is large or hot, the change is not catalogue-only, or the rollback is expensive.

I would not rehearse if I could not make the copy resemble production where it matters. If nobody knows what else touches the table, a tidy rehearsal produces confidence that is worse than none. I would not let a rehearsal replace the cheap, exact read-only checks on production, such as the long-transaction pre-check. And I would not rehearse and ship the contract step in the same breath: it needs a gap, so the rehearsal's finding about what still reads the old column has time to be proven wrong.

## Hands-on exercises

Run these in Lab A, on a machine where Docker works. They are zsh and Bash compatible, top-level lines use no `exit`, `set -e` or `set -u`, the helper functions use `return`, and `rehearse_restore` runs `set -eu` and `exit` inside its own subshell, so none of them can close your terminal. Every loop is bounded and prints a message when it gives up. Outputs are illustrative: your timings, process IDs and counts will differ, and the row counts suit a laptop.

1. **Start the container and wait for it.** Make a working directory, generate a throwaway password and start the container, bound to `127.0.0.1` only.

   ```bash
   WORK="$(mktemp -d)"
   [ -z "$(docker ps -aq --filter name='^mig-lab$')" ] || echo "WARNING: a container named mig-lab already exists; remove it with docker rm -f mig-lab if it came from an earlier run of this lesson" >&2
   export POSTGRES_PASSWORD="$(openssl rand -hex 16)"
   docker run -d --name mig-lab -e POSTGRES_PASSWORD postgres:17-alpine
   unset POSTGRES_PASSWORD

   TRY=1; MAXTRY=30; READY=no
   while [ "$TRY" -le "$MAXTRY" ] && [ "$READY" = no ]; do
     if docker exec mig-lab pg_isready -h 127.0.0.1 -U postgres -q; then READY=yes; else TRY=$((TRY + 1)); sleep 1; fi
   done
   [ "$READY" = yes ] && echo "ready after $TRY attempt(s)" || echo "not ready after $MAXTRY attempts; read docker logs mig-lab" >&2
   ```

   The readiness check goes over TCP on purpose: the image starts a temporary initialisation server that listens on the socket only, so a socket check can pass early and then fail at the restart. The image needs a password to start, so one is generated and passed by name, which keeps the value out of the command line. No port is published, because every command goes through `docker exec`; inside the container the socket needs no password in the image's default setup (check the image page if `psql` asks for one).

   Expected output (illustrative):

   ```text
   9b1f0c6e4d2a7f83c5e1b0a9d8c7f6e5a4b3c2d1e0f9a8b7c6d5e4f3a2b1c0d9
   ready after 4 attempt(s)
   ```

   If you see something else: `name is already in use` means an earlier container exists, so run `docker rm -f mig-lab` and repeat. `not ready after 30 attempts` means a slow machine or a crash, so run `docker logs mig-lab`. Then define the two helpers used from here on, `labsql` for `-c` calls and `labsqlf` for feeding it a file on stdin, and check the load tool exists.

   ```bash
   labsql() { docker exec mig-lab psql -U postgres -d postgres -X -v ON_ERROR_STOP=1 "$@"; }
   labsqlf() { docker exec -i mig-lab psql -U postgres -d postgres -X -v ON_ERROR_STOP=1 "$@"; }
   docker exec mig-lab pgbench --version
   ```

   Expected: a line starting `pgbench (PostgreSQL) 17`. If you see something else: `executable file not found` means this image lacks `pgbench`; stop and check the image page, because exercises 3 to 10 need it.

2. **Create the schema and seed it.** The row count is illustrative; 200,000 suits most laptops.

   ```bash
   cat > "$WORK/schema.sql" <<'EOF'
   CREATE TABLE orders (
     id          bigserial PRIMARY KEY,
     customer_id bigint      NOT NULL,
     status      text        NOT NULL,
     created_at  timestamptz NOT NULL DEFAULT now()
   );

   INSERT INTO orders (customer_id, status, created_at)
   SELECT 1 + (random() * 99999)::bigint,
          (ARRAY['new','paid','paid','paid','shipped','shipped','cancelled'])[1 + (random() * 6)::int],
          now() - random() * interval '30 days'
   FROM generate_series(1, 200000);

   ANALYZE orders;
   SELECT count(*) AS orders, count(DISTINCT status) AS statuses FROM orders;
   EOF
   labsqlf < "$WORK/schema.sql"
   ```

   Expected output (illustrative):

   ```text
   CREATE TABLE
   INSERT 0 200000
   ANALYZE
    orders | statuses
   --------+----------
    200000 |        4
   ```

   If you see something else: `relation "orders" already exists` means an earlier run left the table, so remove the container and start from exercise 1. A very slow seed means a lower row count suits your machine.

3. **Start the write load.** The first script is the order service as it is today: it writes `status` only. A small helper restarts the load with a different script, because later exercises need that.

   ```bash
   cat > "$WORK/write.sql" <<'EOF'
   \set cid random(1, 100000)
   \set oid random(1, 200000)
   \set st random(1, 4)
   BEGIN;
   INSERT INTO orders (customer_id, status)
     VALUES (:cid, CASE :st WHEN 1 THEN 'new' WHEN 2 THEN 'paid' WHEN 3 THEN 'shipped' ELSE 'cancelled' END);
   UPDATE orders
     SET status = CASE :st WHEN 1 THEN 'new' WHEN 2 THEN 'paid' WHEN 3 THEN 'shipped' ELSE 'cancelled' END
     WHERE id = :oid;
   END;
   EOF

   # -R 50 caps the load at 50 transactions per second, so the row counts below stay predictable
   start_load() {
     docker cp "$WORK/$1" "mig-lab:/tmp/$1"
     docker exec mig-lab pkill -x pgbench >/dev/null 2>&1 || true
     sleep 2
     docker exec -d mig-lab sh -c "pgbench -U postgres -n -f /tmp/$1 -c 4 -R 50 -T 900 -P 5 postgres > /tmp/pgbench.log 2>&1"
   }

   start_load write.sql
   sleep 12
   docker exec mig-lab tail -n 3 /tmp/pgbench.log
   ```

   Expected output (illustrative):

   ```text
   progress: 5.0 s, 49.8 tps, lat 1.712 ms stddev 0.941, 0 failed, lag 0.312 ms
   progress: 10.0 s, 50.4 tps, lat 1.674 ms stddev 0.902, 0 failed, lag 0.287 ms
   ```

   The run lasts 900 seconds; if it ends mid-exercise, run `start_load` again with the script that exercise names. If you see something else: an empty log means `pgbench` has not started, so wait and tail again. `failed` above zero means the script hit an error, so read the whole log. If `pkill` is missing, use `docker exec mig-lab sh -c 'kill $(pidof pgbench)'`.

4. **Baseline.** Before you break anything, record what quiet looks like: sessions by state and wait event type, and the locks on `orders` joined with `pg_blocking_pids()`.

   ```bash
   cat > "$WORK/baseline.sql" <<'EOF'
   SELECT state, wait_event_type, count(*) AS sessions
   FROM pg_stat_activity
   WHERE datname = 'postgres' AND backend_type = 'client backend'
   GROUP BY state, wait_event_type
   ORDER BY sessions DESC;

   SELECT l.pid, l.mode, l.granted, pg_blocking_pids(l.pid) AS blocked_by, l.relation::regclass AS relation
   FROM pg_locks l
   WHERE l.locktype = 'relation' AND l.relation = 'orders'::regclass
   ORDER BY l.granted DESC, l.pid;
   EOF
   labsqlf < "$WORK/baseline.sql"
   ```

   Expected output (illustrative):

   ```text
    state  | wait_event_type | sessions
   --------+-----------------+----------
    idle   | Client          |        3
    active |                 |        2
   (2 rows)

    pid |       mode       | granted | blocked_by | relation
   -----+------------------+---------+------------+----------
     94 | RowExclusiveLock | t       | {}         | orders
   (1 row)
   ```

   If you see something else: no rows from the second query is normal when no write is in flight at that instant. Any `granted = f` row means a lock wait is already happening, so read `blocked_by` before going on.

5. **The bad version.** Use three terminals. Terminal 3 is the one where you ran the earlier exercises, because it has `labsql` and `$WORK`. First, in terminal 1, open a transaction and read, and leave it open.

   ```bash
   docker exec -it mig-lab psql -U postgres -d postgres
   ```

   ```sql
   BEGIN;
   SELECT count(*) FROM orders;
   ```

   In terminal 2, run the `ALTER` with no `lock_timeout`. It will hang, which is the point.

   ```bash
   docker exec mig-lab psql -U postgres -d postgres -c "ALTER TABLE orders ADD COLUMN status_code smallint"
   ```

   In terminal 3, look at the queue and the load, then cancel only the `ALTER`.

   ```bash
   labsqlf < "$WORK/baseline.sql"
   docker exec mig-lab tail -n 2 /tmp/pgbench.log
   labsql -c "SELECT pg_cancel_backend(pid) FROM pg_stat_activity WHERE query LIKE 'ALTER TABLE orders%' AND pid <> pg_backend_pid()"
   ```

   Then type `ROLLBACK;` and `\q` in terminal 1. Expected output (illustrative, trimmed):

   ```text
    pid |         mode        | granted | blocked_by | relation
   -----+---------------------+---------+------------+----------
    118 | AccessShareLock     | t       | {}         | orders
    131 | AccessExclusiveLock | f       | {118}      | orders
     94 | RowExclusiveLock    | f       | {131}      | orders
     95 | RowExclusiveLock    | f       | {131}      | orders

   progress: 30.0 s, 0.0 tps, lat 0.000 ms stddev 0.000, 0 failed, lag 0.000 ms
   ```

   Terminal 2 then prints `ERROR: canceling statement due to user request`. The load clients are blocked by the `ALTER`'s pid, not the reader's: the queue, not the holder, stops them. If you see something else: normal throughput means the `ALTER` is not waiting, so check that terminal 1's transaction is open (the prompt shows `postgres=*#`). If the `ALTER` succeeded, drop `status_code` and repeat. If `pg_cancel_backend` returns `f`, the text did not match; cancel by the pid from `pg_stat_activity`.

6. **Expand with a timeout and a bounded retry.** The helper sets `lock_timeout`, prints the effective value from the same connection, turns on timing and tries up to ten times.

   ```bash
   run_ddl() {
     ddl_sql="$1"; ddl_try=1; ddl_max=10; ddl_ok=no
     while [ "$ddl_try" -le "$ddl_max" ] && [ "$ddl_ok" = no ]; do
       if labsql -c "SET lock_timeout = '2s'" -c "SHOW lock_timeout" -c '\timing on' -c "$ddl_sql"; then
         ddl_ok=yes
       else
         echo "attempt $ddl_try of $ddl_max failed; sleeping 2s before the next" >&2
         ddl_try=$((ddl_try + 1)); sleep 2
       fi
     done
     if [ "$ddl_ok" != yes ]; then
       echo "gave up after $ddl_max attempts on: $ddl_sql. Find the blocker with the queue query from exercise 4." >&2
       return 1
     fi
   }

   run_ddl "ALTER TABLE orders ADD COLUMN status_code smallint" \
     && run_ddl "ALTER TABLE orders DROP COLUMN status_code" \
     && run_ddl "ALTER TABLE orders ADD COLUMN status_code smallint" \
     || echo "stopped: a step did not finish, so the schema is not in the state the next step expects" >&2
   ```

   Expected output for each call (illustrative):

   ```text
   SET
    lock_timeout
   --------------
    2s
   (1 row)

   Timing is on.
   ALTER TABLE
   Time: 4.812 ms
   ```

   The second call is the rollback, and its time goes in the report. The helper returns 1 once the attempts run out, and the `&&` chain stops there, so a failed expand never runs the rollback against a column that was not added. To watch the retry fire, hold a read open in another terminal as in exercise 5, run `run_ddl`, let two attempts fail, then roll the reader back. If you see something else: a `lock_timeout` of `0` means the setting did not reach the statement, and you do not go on until it prints `2s`. `already exists` after the third call means the second failed, so check with `\d orders`.

7. **Build the index, check it, time its rollback.** A concurrent build cannot run in a transaction block, which `psql -c` respects because each `-c` is its own command.

   ```bash
   labsql -c '\timing on' -c "CREATE INDEX CONCURRENTLY orders_status_code_created_idx ON orders (status_code, created_at)"
   labsql -c "SELECT c.relname, i.indisvalid, i.indisready FROM pg_index i JOIN pg_class c ON c.oid = i.indexrelid WHERE i.indrelid = 'orders'::regclass ORDER BY c.relname"
   labsql -c '\timing on' -c "DROP INDEX CONCURRENTLY orders_status_code_created_idx"
   labsql -c '\timing on' -c "CREATE INDEX CONCURRENTLY orders_status_code_created_idx ON orders (status_code, created_at)"
   ```

   Expected output (illustrative):

   ```text
   CREATE INDEX
   Time: 612.4 ms
                  relname               | indisvalid | indisready
   -------------------------------------+------------+------------
    orders_pkey                         | t          | t
    orders_status_code_created_idx      | t          | t

   DROP INDEX
   Time: 38.7 ms
   ```

   To see the story's slow rollback, hold a read open in terminal 1 as in exercise 5 and run the drop again in terminal 3; expect it to wait until you roll the reader back, and record how long.

   To get an invalid index on purpose, use a reader that holds a snapshot. The plain read from exercise 5 will not do, because in READ COMMITTED a transaction holds no snapshot between statements and the concurrent build does not wait for it. First drop the index again with no reader open. Then in terminal 1 run `BEGIN ISOLATION LEVEL REPEATABLE READ;` followed by `SELECT 1 FROM orders LIMIT 1;`, and leave it open. In terminal 2 run the create without a `lock_timeout`, so it waits for old snapshots, and in terminal 3 cancel it:

   ```bash
   labsql -c "CREATE INDEX CONCURRENTLY orders_status_code_created_idx ON orders (status_code, created_at)"
   labsql -c "SELECT pg_cancel_backend(pid) FROM pg_stat_activity WHERE query LIKE 'CREATE INDEX CONCURRENTLY%' AND pid <> pg_backend_pid()"
   labsql -c "SELECT c.relname, i.indisvalid FROM pg_index i JOIN pg_class c ON c.oid = i.indexrelid WHERE i.indrelid = 'orders'::regclass ORDER BY c.relname"
   ```

   Expect `indisvalid` to be `f` for the leftover. Roll back terminal 1, run `DROP INDEX CONCURRENTLY orders_status_code_created_idx` and rebuild. A `lock_timeout` that fires during the build leaves the same invalid index behind, which is a reason to keep the two-second value for the `ALTER` and not for the index build in production scripts, which is also why the lab builds the index with no `lock_timeout` at all. If you see something else: `cannot run inside a transaction block` means your client wrapped the command, so use one `-c` each. A build that waits is waiting for older transactions, so look for an `idle in transaction` session.

8. **Backfill in batches, and watch.** First deploy "release N+1": the load writes both columns. Then run the bounded loop, which commits each batch and samples lock waits between batches.

   ```bash
   cat > "$WORK/write_both.sql" <<'EOF'
   \set cid random(1, 100000)
   \set oid random(1, 200000)
   \set st random(1, 4)
   BEGIN;
   INSERT INTO orders (customer_id, status, status_code)
     VALUES (:cid, CASE :st WHEN 1 THEN 'new' WHEN 2 THEN 'paid' WHEN 3 THEN 'shipped' ELSE 'cancelled' END, :st);
   UPDATE orders
     SET status = CASE :st WHEN 1 THEN 'new' WHEN 2 THEN 'paid' WHEN 3 THEN 'shipped' ELSE 'cancelled' END,
         status_code = :st
     WHERE id = :oid;
   END;
   EOF
   start_load write_both.sql

   BATCH=5000; PAUSE=0.5; MAXB=500; n=0; moved=1
   LSN0="$(labsql -q -t -A -c "SELECT pg_current_wal_lsn()" | tail -n 1)"
   while [ "$moved" -gt 0 ] && [ "$n" -lt "$MAXB" ]; do
     n=$((n + 1))
     moved="$(labsql -q -t -A -c "SET lock_timeout = '2s'" -c "
       WITH u AS (
         UPDATE orders
         SET status_code = CASE status WHEN 'new' THEN 1 WHEN 'paid' THEN 2 WHEN 'shipped' THEN 3 WHEN 'cancelled' THEN 4 END
         WHERE id IN (SELECT id FROM orders WHERE status_code IS NULL ORDER BY id LIMIT $BATCH)
         RETURNING 1)
       SELECT count(*) FROM u" | tail -n 1)"
     case "$moved" in ''|*[^0-9]*) echo "unexpected output from psql: '$moved'; stopping the loop" >&2; moved=0 ;; esac
     waiters="$(labsql -q -t -A -c "SELECT count(*) FROM pg_stat_activity WHERE wait_event_type = 'Lock' AND datname = 'postgres'" | tail -n 1)"
     echo "batch $n moved=$moved lock_waiters=$waiters"
     sleep "$PAUSE"
   done
   [ "$n" -lt "$MAXB" ] || echo "stopped at the batch limit ($MAXB); rows may remain, run it again" >&2
   labsql -c "SELECT pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), '$LSN0'::pg_lsn)) AS wal_during_backfill"
   docker exec mig-lab tail -n 6 /tmp/pgbench.log
   labsql -c "SELECT count(*) AS still_null FROM orders WHERE status_code IS NULL"
   ```

   Expected output (illustrative, trimmed):

   ```text
   batch 1 moved=5000 lock_waiters=0
   batch 2 moved=5000 lock_waiters=0
   ...
   batch 46 moved=3116 lock_waiters=0
   batch 47 moved=0 lock_waiters=0
    wal_during_backfill
   ---------------------
    64 MB

   progress: 55.0 s, 50.2 tps, lat 1.901 ms stddev 1.320, 0 failed, lag 0.355 ms
    still_null
   ------------
            0
   ```

   The numbers hang together like this: the 200,000 seeded rows plus about 28,000 inserted by the paced load since exercise 3 leave roughly 228,000 rows without `status_code`, which is 45 full batches of 5,000 and a last one of 3,116; yours will differ with how long you spent on earlier exercises. The WAL figure includes the load's own writes, so compare it with a similar stretch of load alone before reading anything into it; it stands in for what a replica would have to replay. Record the highest latency in the progress lines during the backfill. If you see something else: `lock_waiters` above zero for several batches means something holds locks the batches need, so run the queue query from exercise 4. A `still_null` that stays above zero means the load is not writing `status_code`, so check that `start_load write_both.sql` took effect. To compare the other order, repeat from exercise 6 with the index built after this loop.

9. **Switch reads and compare.** Two read scripts, one per column, each run for 30 seconds while the write load continues.

   ```bash
   cat > "$WORK/read_old.sql" <<'EOF'
   SELECT count(*) FROM orders WHERE status = 'paid' AND created_at > now() - interval '1 day';
   EOF
   cat > "$WORK/read_new.sql" <<'EOF'
   SELECT count(*) FROM orders WHERE status_code = 2 AND created_at > now() - interval '1 day';
   EOF
   docker cp "$WORK/read_old.sql" mig-lab:/tmp/read_old.sql
   docker cp "$WORK/read_new.sql" mig-lab:/tmp/read_new.sql
   docker exec mig-lab pgbench -U postgres -n -f /tmp/read_old.sql -c 2 -T 30 postgres | grep -E "latency average|tps"
   docker exec mig-lab pgbench -U postgres -n -f /tmp/read_new.sql -c 2 -T 30 postgres | grep -E "latency average|tps"
   labsql -c "EXPLAIN (COSTS OFF) SELECT count(*) FROM orders WHERE status_code = 2 AND created_at > now() - interval '1 day'"
   ```

   Expected output (illustrative):

   ```text
   latency average = 14.210 ms
   tps = 140.7 (without initial connection time)
   latency average = 0.912 ms
   tps = 2193.2 (without initial connection time)
   ```

   The `EXPLAIN` should show an index-based plan. The comparison favours the new column because the old one has no index, which is the reason for the index and not a claim about `smallint`. If you see something else: similar latencies mean the planner may not be using the index, so read the plan and run `ANALYZE orders`.

10. **Contract as a gate.** Take a dump first, time a restore, deploy "release N+2" which stops writing the old column, and only then drop it.

    ```bash
    timed() {
      local t0 t1 rc=0
      t0="$(date +%s)"
      "$@" || rc=$?
      t1="$(date +%s)"
      echo "elapsed: $((t1 - t0)) s (whole seconds)"
      return "$rc"
    }

    rehearse_restore() (
      set -eu
      scratch_db="orders_rehearsal_${BASHPID:-$$}_$RANDOM"
      timed docker exec mig-lab pg_dump -U postgres -Fc -t orders -f /tmp/orders.dump postgres || exit 1
      docker exec mig-lab createdb -U postgres "$scratch_db" || exit 1
      trap 'docker exec mig-lab dropdb -U postgres "$scratch_db"' EXIT
      timed docker exec mig-lab pg_restore --exit-on-error -U postgres -d "$scratch_db" /tmp/orders.dump || exit 1
      rows="$(docker exec mig-lab psql -XAt -v ON_ERROR_STOP=1 -U postgres -d "$scratch_db" -c 'SELECT count(*) FROM orders')" || exit 1
      [ "$rows" -ge 200000 ] || { echo "restored fewer than the seeded 200000 orders" >&2; exit 1; }
      echo "restored rows: $rows"
    )
    contract_ready=no

    cat > "$WORK/write_new.sql" <<'EOF'
    \set cid random(1, 100000)
    \set oid random(1, 200000)
    \set st random(1, 4)
    BEGIN;
    INSERT INTO orders (customer_id, status_code) VALUES (:cid, :st);
    UPDATE orders SET status_code = :st WHERE id = :oid;
    END;
    EOF
    if rehearse_restore && run_ddl "ALTER TABLE orders ALTER COLUMN status DROP NOT NULL" && start_load write_new.sql; then
      sleep 15
      contract_ready=yes
    else
      echo "restore rehearsal or new-write rollout failed; stop here" >&2
    fi

    NULLS="$(labsql -q -t -A -c "SELECT count(*) FROM orders WHERE status_code IS NULL" | tail -n 1)"
    [ "$NULLS" = 0 ] && echo "gate: backfill complete" || echo "gate FAILED: $NULLS rows have no status_code" >&2
    docker exec mig-lab tail -n 2 /tmp/pgbench.log
    ```

    If the gate line says the backfill is complete and the load shows no failures, take the step and read the load afterwards.

    ```bash
    if [ "${contract_ready:-no}" = yes ] && [ "${NULLS:-unknown}" = 0 ]; then
      run_ddl "ALTER TABLE orders DROP COLUMN status"
    else
      echo "contract blocked: repeat the restore rehearsal and backfill check" >&2
    fi
    docker exec mig-lab tail -n 2 /tmp/pgbench.log
    ```

    Expected output (illustrative):

    ```text
    elapsed: 2 s (whole seconds)
    elapsed: 3 s (whole seconds)
    restored rows: 235640

    gate: backfill complete
    progress: 20.0 s, 50.1 tps, lat 1.629 ms stddev 0.812, 0 failed, lag 0.301 ms
    ALTER TABLE
    Time: 3.2 ms
    progress: 25.0 s, 49.9 tps, lat 1.644 ms stddev 0.833, 0 failed, lag 0.322 ms
    ```

    The restored count is the 200,000 seed plus everything the paced load inserted, so it is close to the live count at the time of the dump; compare the two. The restore time (the helper prints whole seconds so it behaves the same in bash and zsh) goes on the plan with "at least" in front of it. Record your go or no-go in the report in exercise 11, with the gate line and the two times as evidence. If you see something else: `pg_restore` complaints about a sequence or owner can be noise in a scratch database, so check whether the count arrived. A failed gate means the dual write is incomplete, so do not drop the column. Failures after the drop mean a writer still names `status`, which is the contract step meeting an old release and the reason for the gate; to see it, restart the load with `write_both.sql`.

11. **Write the go or no-go checklist and the rehearsal report.** These are templates you fill from what you measured. Keep them in `$WORK` for the lab, and in the change ticket in real life.

    ```bash
    cat > "$WORK/go-no-go.md" <<'EOF'
    # Go or no-go: orders.status to orders.status_code

    - [ ] The load, row count and skew are written in the report, with how they differ from production.
    - [ ] Every step ran through the retry wrapper and printed lock_timeout = 2s on the same connection.
    - [ ] A pre-check on production lists transactions older than the agreed threshold, and none is a surprise.
    - [ ] Each rollback was run and timed. Each is within budget, or the exception is recorded with its reason.
    - [ ] A cancelled CREATE INDEX CONCURRENTLY was tried, and the indisvalid check is in the plan.
    - [ ] Release N+1 (writes both) has been the only version running for the agreed period.
    - [ ] The backfill is complete: no rows with a null status_code, and a sample of old and new values agrees.
    - [ ] A dump was taken and a restore into a scratch database was timed.
    - [ ] Someone who is awake owns the contract step and knows it is the point of no return.
    EOF

    cat > "$WORK/rehearsal-report.md" <<'EOF'
    # Rehearsal report: orders.status to orders.status_code

    Date:
    Owner:
    Environment: local postgres:17-alpine container, rows:, load:, tool versions:

    ## Phases and timings
    | Phase    | Apply time | Rollback time | Worst lock wait | Worst latency seen |
    | -------- | ---------- | ------------- | --------------- | ------------------ |
    | Expand   |            |               |                 |                    |
    | Index    |            |               |                 |                    |
    | Backfill |            |               |                 |                    |
    | Switch   |            |               |                 |                    |
    | Contract |            |               |                 |                    |

    ## Lock waits observed
    ## Differences from production (volume, skew, plans, replicas, poolers, other workloads)
    ## Not rehearsed
    ## Decision (go or no-go, and why)
    ## Owner and on-call contact
    EOF
    cat "$WORK/go-no-go.md" | head -n 3
    ```

    Expected output (illustrative):

    ```text
    # Go or no-go: orders.status to orders.status_code

    - [ ] The load, row count and skew are written in the report, with how they differ from production.
    ```

    Fill in the report from your own runs, including a line under "Not rehearsed" for the replica and the pooler. If you see something else: an empty file means the `EOF` line was indented, so paste it again with `EOF` at the start of its line.

12. **Clean up.** Remove only the container this lesson created and the temporary directory.

    ```bash
    docker rm -f mig-lab
    unset -f labsql labsqlf run_ddl start_load
    case "${WORK:-}" in */tmp.*) [ -d "$WORK" ] && rm -rf "$WORK" ;; *) echo "WORK is not a mktemp path; not removing anything" >&2 ;; esac
    ```

    Expected output (illustrative):

    ```text
    mig-lab
    ```

    If you see something else: `No such container` means it is already gone. In a new shell `WORK` is empty and the guard removes nothing, so delete the directory from exercise 1 by hand. Check with `docker ps -a --filter name=mig-lab`.

## Common mistakes

- Running the migration once on an empty database and calling it rehearsed. It proves the SQL parses. Seed with production's shape and run under write load.
- Setting `lock_timeout` on a connection the statement does not use. Through a transaction-mode pooler it may belong to another server connection. Use a direct connection and print the effective value from the same session.
- Retrying forever against a table a nightly job holds for an hour. Bound the attempts, and make the final message say where to look.
- Wrapping `CREATE INDEX CONCURRENTLY` in the tool's default transaction. It refuses. Give it its own file, and check `indisvalid` after any failure or cancellation.
- Starting the backfill before the application dual-writes. New rows arrive unfilled and the loop never reaches zero.
- Taking the contract step because the rehearsal went well. The rehearsal says what the step costs, not whether anything still reads the column. Gate on the dump, the timed restore, the null count and the longest scheduled job.
- Reading a time as a verdict without asking what it measured. The 40 seconds in the story was a long reader the test had placed there.
- Leaving the gaps out of the report, which invites the reviewer to assume there are none.

## Check your understanding

1. A reader holds `ACCESS SHARE` on `orders` and an `ALTER` is waiting. Why does a new insert, which does not conflict with the reader, still wait?
2. What does `lock_timeout` bound that `statement_timeout` does not, and why set it short for an expand step?
3. A `CREATE INDEX CONCURRENTLY` was cancelled. What do you check and do, and why is running the statement again not enough?
4. Why must the dual-write release be live before the backfill, and what does a null count that stops falling tell you?
5. Which phase has no cheap rollback, and what does the rehearsal tell you about it?
6. Name two ways production differs from your container and how each goes into the report.

> [!question]- Answers
>
> 1. The insert needs `ROW EXCLUSIVE`, which conflicts with the `ALTER`'s waiting `ACCESS EXCLUSIVE` request, and a later request does not jump ahead of a waiting request it conflicts with. It waits behind the `ALTER`, not the reader.
> 2. It bounds only the wait for a lock, so it cancels a statement stuck in a queue without limiting a legitimately long one. A short value lets stalled writes recover before callers time out, and the retry picks another moment.
> 3. Check `pg_index.indisvalid`. If it is `f`, drop the leftover with `DROP INDEX CONCURRENTLY` and build again. Rerunning fails because the name exists, and the leftover costs update overhead while it sits there.
> 4. Otherwise new rows arrive with a null `status_code` as fast as the loop fills them. A null count that stops falling means some writer, such as an old Pod, a batch job or a script, is not writing both columns.
> 5. The contract step. The rehearsal measures the dump and the restore into a scratch database, a lower bound on real recovery, and the report states that and records the number.
> 6. Any two of: volume and skew (row counts and how the values were seeded), replicas (lag inferred from log volume), poolers (the connection string differed), other workloads such as an export (the production pre-check covers it), autovacuum (not reproduced).

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/capacity-and-load-reasoning-with-measurements|Career 20: Capacity and load reasoning with measurements]]. Next optional lesson: [[learn/threat-modelling-a-platform-change-in-a-lab|Career 22: Threat modelling a platform change in a lab]].

Senior reading: [[patterns/postgres-expand-contract-migrations]] for the phases and release ordering, [[experiences/postgres-lock-queue-lab]] and [[runbooks/postgres-lock-queue-triage]] for the lock chain and what to cancel, [[runbooks/postgres-slow-queries-and-cpu-saturation-triage]] for when the table is slow rather than stuck, [[patterns/postgres-connection-pooling-gke]] for session settings behind a pooler, [[patterns/postgres-autovacuum-health-and-tuning]] for what a backfill leaves behind, and [[standards/production-change-checklist]] for the risk class and rollback plan the change needs. Back to [[learn/index|the learning path]].

## Sources

- PostgreSQL 17 documentation, ALTER TABLE (https://www.postgresql.org/docs/17/sql-altertable.html): the lock taken by `ADD COLUMN`, `DROP COLUMN` and `SET NOT NULL`, and what `DROP COLUMN` does and does not do to the table.
- PostgreSQL 17 documentation, CREATE INDEX (https://www.postgresql.org/docs/17/sql-createindex.html): `CONCURRENTLY`, the transaction block restriction and invalid indexes.
- PostgreSQL 17 documentation, Explicit Locking (https://www.postgresql.org/docs/17/explicit-locking.html): lock modes and their conflicts.
- PostgreSQL 17 documentation, Client Connection Defaults (https://www.postgresql.org/docs/17/runtime-config-client.html): `lock_timeout` and `statement_timeout`.
- PostgreSQL 17 documentation, pgbench (https://www.postgresql.org/docs/17/pgbench.html): custom scripts, `-c`, `-T`, `-P` and the progress report.
- PostgreSQL 17 documentation, The Cumulative Statistics System (https://www.postgresql.org/docs/17/monitoring-stats.html): `pg_stat_activity` and its wait event columns.
- Docker Hub, official `postgres` image (https://hub.docker.com/_/postgres): the `postgres:17-alpine` tag, environment variables and initialisation behaviour.

The sources were not re-checked on 2026-12-03.

## Related

- [[patterns/postgres-expand-contract-migrations]]
- [[experiences/postgres-lock-queue-lab]]
- [[learn/writing-a-safe-change-plan]]
- [[learn/upgrades-patching-and-end-of-life-hygiene]]
