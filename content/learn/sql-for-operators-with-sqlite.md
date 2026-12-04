---
title: "Career 47: SQL for operators with SQLite: inventory, incidents and drift"
description: "Load inventory and incident CSVs into SQLite, join them, group them, use window functions to find version drift and check every answer against plain Python."
type: guide
tags:
  - learning
  - linux
  - incident-management
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 4 h | You need: [[learn/python-for-ops|Scripting 03: Python for ops]] and [[learn/text-and-data-tools|Linux 03: Text and data tools]] | Lab: Lab A, a Linux VM or a shell on a Linux machine, with Python 3 and nothing else installed; generated data only, no containers and no cloud resources

> [!info] What was run, and what only read
> Every script and query in this lesson was run once, as written, with `bash` on Linux against the `sqlite3` module of the Python 3 that came with that machine, which reported SQLite 3.53.1. The same blocks were run again under a second Python that reported SQLite 3.45.1, with identical results. The tables of output below were pasted from that run, apart from temporary directory names. The data is seeded and the answers are deterministic, so yours should match exactly; if a number differs, the difference is the lesson. Not run: `zsh`, macOS, any SQLite older than that, and the `sqlite3` command-line shell, which was not installed on the test machine (the backup lesson found the same). Version thresholds quoted here come from memory of the SQLite release history and were not re-checked: window functions from 3.25, `STRICT` tables from 3.37, `FULL OUTER JOIN` from 3.39. The loader refuses to run below 3.39, so a wrong memory fails loudly. The behaviour of `.import` in the CLI is described from the documentation only.

> [!warning] Exports can hold real hostnames and people's names
> The lab uses invented hosts. When you repeat this on a real inventory or ticket export, check what the file contains before it lands on a laptop, and delete the database file when you are done. Resolver names, ticket text and on-call names in an incident export are the usual surprises.

Most operations questions that arrive as "can you pull the numbers" are really three small tables and a join. One file says what should exist, one says what was seen, one says what went wrong. The spreadsheet answer works until somebody asks a second question, and then it turns into a tab of lookups nobody wants to inherit. SQLite is the cheapest way out: a single file, no server, a language that has been asking and answering this kind of question for decades, and a loader short enough to read in one sitting. This lesson uses it as a scratchpad for analysis. It is not a recommendation to run an inventory in SQLite.

The case is invented, like the team in it. A platform group at an imaginary online shop had been told by a manager that hosts running the wrong version "seem to page a lot", and was asked to confirm or kill the idea before a patching budget was argued over. Three exports existed: the inventory from the configuration tool (host, role, environment, expected version, asset tag), a weekly snapshot job's record of the version it saw on each host, and the incident tracker's list. An engineer opened a spreadsheet, joined the files on the host name with lookups, and came back with a clean answer within the hour: three drifted hosts, nothing missing, nothing unknown, and most incidents in the web and api roles, as you would expect from the biggest tiers. The answer was wrong in four separate ways, and finding them is what this lesson is made of.

## What you will learn

- How to load CSV into SQLite with explicit types and a loader that counts what it rejects instead of swallowing it.
- How inner, left and full joins differ in what they hide, and how a join to a table with many rows per host inflates every count.
- How `GROUP BY`, `HAVING` and date arithmetic give incident counts and time to restore per role, and what they leave out.
- How `ROW_NUMBER`, `LAG` and running counts answer "latest" and "what changed", and why the `ORDER BY` inside them needs a tiebreaker.
- How to define drift as three buckets, and how to get expected output from a calculation that does not share code with your SQL.

## One word, two meanings

Two words in this lesson are overloaded. A "window" here is a SQL window function, a calculation over a set of rows related to the current row; the time windows that make dashboards lie are in [[learn/metrics-that-lie-averages-percentiles-and-cardinality|Career 39: How averages, windows, percentiles and missing data mislead dashboards]], and the two are unrelated. "Drift" here means the inventory says one thing and the observation says another. It is not the GitOps meaning (a live object differing from what the repository declares, see [[runbooks/argocd-sync-failure-and-drift]]) and not the infrastructure-as-code meaning (state differing from configuration, see [[learn/reading-a-terraform-plan-like-a-reviewer|Career 29]]). It overlaps with both in practice, but the data and the fix are different.

## The first answer, and the four ways it was wrong

The spreadsheet had looked up each inventory host in the snapshot sheet and compared versions. Here is what the team found when they rebuilt the same thing in SQL and then kept pulling on it.

Hosts were spelled inconsistently. The inventory said `WEB-04`; the snapshot job wrote `WEB-04 ` with a trailing space once and `web-04` another time. A join on the raw text matched none of them. In the spreadsheet that showed as a blank lookup, which the formula treated as "no data, skip". Web-04 was quietly out of the analysis, and a host that exists in both files was missing from one and unknown to the other. Normalising the key with `lower(trim(host))` is enough. What matters is counting what the normalisation changed, so the damage is a number in the output and not a feeling.

Versions had been through a number type. The expected version `4.10` and the observed `4.1` are different strings, and possibly different releases, but a spreadsheet that treats the column as a number thinks they are equal, and a database column with `REAL` affinity would store both as `4.1`. The first answer saw no drift on web-02, because the spreadsheet compared the two as the same number. A text comparison sees it, and now there is a real question for a human: is `4.1` a re-saved `4.10`, or a host that fell back a release? Data cannot settle that, and the team decided to keep strict text comparison and flag the host, rather than let a type conversion make the decision invisibly.

Rows multiplied. Joining inventory to snapshots to incidents on the host name gives, for each host, every snapshot paired with every incident. A host with three snapshots and four incidents contributes twelve rows. Counting rows, which is what the spreadsheet did, answers a different question from counting incidents. This one did not change the conclusion by itself, but it made the web tier look like it had nearly three times the incidents it had, and nobody noticed because the busiest roles looked busy either way.

The newest snapshot was not chosen deterministically. Two snapshots for `api-02` carried the same timestamp, one from the job and one from a manual re-run, and "take the latest" picked whichever the sheet happened to list last. The versions agreed, so no harm was done this time. A tie on the sort key is how a query gives different answers on different days with the same data.

The four fixes are small. What the team changed was the process: load once into typed tables, count rejects and mismatches on every load, and check the answers against a second calculation that does not use the first one's logic.

## Loading CSV into SQLite

### Which loader

There are two honest ways in. The `sqlite3` shell has `.import --csv`, which is quick and good for a look at a file. It loads what it finds as text and leaves conversion to the column's declared type, so what you get depends on the table you created first and on the version of the shell. The documentation says the table is created from the header line if it does not exist, and says a table that does exist has its first line treated as data unless you tell it to skip, with `--skip 1` available in recent versions. Those are the details to test with a throwaway file in your own version, not to take from this page.

A short Python script with the `csv` module (see [[learn/python-for-ops|Scripting 03]]) is slower to write once and better afterwards. It states types, turns empty fields into `NULL` deliberately, normalises keys in one place, and counts and prints every row it refuses. The lab uses the script, partly because the shell is not on the lab machine and partly because an explicit loader is what you will want to keep. If you do have the shell, `.import` is a fine way to look at the same files first.

| Question           | `.import --csv` in the shell                       | Python `csv` and parameterised inserts          |
| ------------------ | -------------------------------------------------- | ----------------------------------------------- |
| Speed to first row | Seconds                                            | Minutes                                         |
| Types              | Whatever the table declares, with affinity applied | Whatever you convert, per column                |
| Empty fields       | Check in your version whether you get `''` or NULL | A line of code you wrote                        |
| Bad rows           | Behaviour depends on the table and version         | Caught, counted and printed                     |
| Key clean-up       | Afterwards, in SQL                                 | At load time, keeping the raw value beside it   |
| Best for           | A first look at an unfamiliar export               | A load you will repeat or hand to somebody else |

### Types, and what `STRICT` does and does not do

SQLite columns have type affinity, not rigid types. An `INTEGER` column will convert text that looks like an integer on the way in, which is how `00123` becomes `123`. A `REAL` column will turn `4.10` into `4.1`. Neither is an error, and both destroy information. `STRICT` tables (3.37 or later) reject values that cannot be converted, so `'abc'` into an `INTEGER` column fails loudly, but a strict `INTEGER` column still converts `'00123'` to `123`. Strictness catches garbage; it does not protect an identifier from looking like a number. The fix is a decision: identifiers, asset tags and version strings are `TEXT`, always, even when every value you have seen is digits. Exercise 9 demonstrates all three behaviours so you do not have to take this on trust.

For snapshots and incidents the lab keeps the raw host text beside the normalised key (`host_raw` and `host`); inventory hosts are normalised at load and keep no raw copy. That is the one structural choice worth copying: normalise, but keep what you were given, so any surprise can be traced to the original byte sequence.

### Empty fields and duplicates

A CSV has no `NULL`. An open incident has an empty `resolved_at`, and the loader maps the empty string to `NULL` on purpose, so that date arithmetic and `IS NULL` work and a stray `''` cannot sneak into a comparison. A query at the end of exercise 4 checks that no empty strings remain. Duplicates are the other thing a CSV carries freely. The snapshot export in the lab contains one exact repeat of a row; the primary key rejects it and the loader reports it. Whether to skip, keep or stop on a duplicate is a decision for each export. The loader reports each skip on the error stream, but it does not compare the rejected row with the stored one, so you confirm by looking that the rows are identical before trusting the skip.

## Joins

An `INNER JOIN` keeps only the hosts present on both sides, which is the right tool when you already know both sides are complete, and the worst tool for finding what is missing, because the missing rows are exactly the ones it drops. A `LEFT JOIN` keeps every row from the left table and fills the right side with `NULL` where there is no match; filtering for `NULL` on the right gives an anti-join, "inventory hosts with no snapshot". A `FULL OUTER JOIN` (3.39 or later) keeps unmatched rows from both sides and is the natural shape of the drift question. On an older SQLite you can build it from two left joins, one in each direction, built as a `LEFT JOIN` plus a `UNION ALL` of the reverse `LEFT JOIN` filtered to unmatched rows.

### The fan-out trap

When you join a table to two others that each have many rows per key, the rows multiply. The lab's `fanout.sql` joins inventory to snapshots and to incidents at once. Counting rows gives 26 for the web role. Counting distinct incident IDs gives 9, which is the real number. `count(DISTINCT ...)` is a patch. The cure is to aggregate each many-sided table down to one row per host before you join, which is what `fixed.sql` does, and which also makes the query faster and the intent obvious to the next reader. A useful habit: before trusting any joined count, run the same join without the aggregate and look at the row count against the tables you started with.

## GROUP BY, HAVING and dates

Timestamps in the lab are ISO 8601 text, `2026-11-09T10:07:00Z`. SQLite has no datetime type, but this form sorts correctly as text and `julianday()` reads it, so a difference of two timestamps multiplied by 24 gives hours. The `roles.sql` query counts incidents per role, counts how many are still open, and averages the time to resolve. Three things to say about its output. `AVG` ignores `NULL`, so open incidents are left out of the mean and the figure flatters a role with long-running incidents; the output shows the open count beside it for that reason. `HAVING` filters groups after they are formed, which is why `HAVING count(*) >= 2` can drop the cache role where `WHERE` could not. And the mean itself is a summary the metrics lesson warns about; with twenty incidents, nineteen of them in the three roles that survive the filter, it is a way to sort roles, not a measurement.

## Window functions

A window function computes over a set of rows related to the current one without collapsing them the way `GROUP BY` does. It needs SQLite 3.25 or later. Windows are evaluated after `WHERE`, `GROUP BY` and `HAVING`, which has a practical consequence: you cannot put a window function in a `WHERE` clause. Compute it in a subquery or a common table expression and filter outside.

The three that earn their place in operations work:

- `ROW_NUMBER() OVER (PARTITION BY host ORDER BY observed_at DESC, snapshot_id DESC)` numbers each host's snapshots newest first. Keeping `rn = 1` gives the latest per host, which is how `latest.sql` works. The second sort key is the tiebreaker, and without it two snapshots with the same timestamp are ordered arbitrarily. `api-02` is the planted case.
- `LAG(version) OVER (PARTITION BY host ORDER BY observed_at, snapshot_id)` reads the previous row's value within the host. Comparing it with the current one finds when a version changed, and `changes.sql` lists those moments.
- A running count with `count(*) OVER (ORDER BY ...)` gives incidents so far. The default frame when you write `ORDER BY` is a `RANGE` frame, which treats rows that tie on the sort key as one group. `running.sql` shows both on `web-02`, which has two incidents on the same day: the default frame says 3 for both, and an explicit `ROWS` frame with a unique tiebreaker says 2 and then 3. Neither is a bug; they answer different questions, and you should know which you asked.

## Drift as a three-way comparison

Inventory against observation gives three failure shapes, not one. A host in the inventory with no observation is **missing**: it may be decommissioned, the agent may be dead, or the snapshot job may have skipped it. A host observed but not in the inventory is **unknown**: somebody built it by hand, or the inventory is stale. A host in both with different versions is **drifted**. They have different owners and different fixes, so the report keeps them apart. The `drift.sql` query takes the latest snapshot per host, full-outer-joins it to the inventory, and returns every row that is not clean.

For the counts in the lab: twelve inventory hosts, twelve distinct observed hosts once names are normalised (`scratch-09` is not in the inventory), and one inventory host (`batch-01`) never observed, so eleven hosts are in both. After the join, four hosts are drifted, one is missing and one is unknown.

## Generated data, and where the expected answer comes from

The CSVs come from `gen.py`, which uses `random.Random(20261203)` with a fixed seed for the timestamp jitter and a hand-written plan for everything that matters. Do not use SQLite's own `random()` to generate test data you will compare against: it is not seeded in a way you can reproduce. The generator plants known defects on purpose: a host with an upper-case name in the inventory and mixed case and a trailing space in the snapshots, a duplicate snapshot row, a host in only one file each way, two snapshots with the same timestamp, open incidents with an empty `resolved_at`, and a `4.10` that arrives as `4.1`.

The expected output does not come from reading the SQL's output and nodding. `check.py` recomputes the latest snapshot per host, the drift buckets and the per-role figures with plain Python from the CSV files, using no SQL, and compares the sets with what the queries return. If the SQL and the Python agree, both are probably right, because they would have to share a mistake. If you change a defect in the data, the check proves the SQL moved in the direction you expected, which a single passing run cannot.

## What a lab cannot show

Volume comes first. Twelve hosts fit in your head; a few hundred thousand rows in an export bring slow loads, indexes you did not need before and queries whose plans change. Real exports bring encodings, byte-order marks, embedded commas and newlines in free-text fields, and dates in three formats, which the `csv` module copes with but your assumptions may not. The lab's inventory is clean by construction, and the meaning of a real inventory's fields (what "expected version" means for a host mid-rollout) belongs to its owners, not to the query.

SQLite is a single-writer, embedded engine. Nothing here shows what happens with concurrent writers, replicas, permissions or an operational database under load, and a notebook of exports is a snapshot of one afternoon, not a monitoring system. Finally, a correlation between drift and incidents on a dozen hosts is a reason to look, not evidence of cause. Hosts may drift because they were touched during an incident, which would reverse the arrow.

## Choices the team argued over

### In memory or in a file

An in-memory database is tidy and vanishes. A file lets a reviewer open exactly what you analysed, run your queries and disagree. The team chose a file, and chose to open it read-only for every query after the load, which costs one line and means an analysis query can never alter the data. The habit comes straight from [[ai/validating-generated-sql-before-execution]], which makes the same case for read-only access when a query came from somewhere else.

### Normalise at load or at query time

Normalising in the loader gives every later query a clean key and one place to fix. Normalising in each query keeps the stored data identical to the export and makes every join longer. The compromise in the lab is to do it at load and keep the raw value beside it. The cost is that the loader embodies a decision (trim, then lower-case) that is wrong for any export where case is meaningful, so say so in the report.

### Strict text versions or smarter comparison

The first instinct is to parse versions and compare them properly. The team resisted it for the first pass: version schemes differ (a date, a semantic version, a build number), the parser would encode a guess, and the number of hosts was small enough to look at. The compromise was strict equality plus an explicit waiver list in the query, so the one doubtful host appears in the report as a decision and not as a silent coercion. If the list grows past a handful, that is the point at which to write a real comparison.

### One wide table or three

One wide table with a row per snapshot per incident is easy to build and brings the fan-out with it. Three narrow tables with a key each cost a join but keep every count honest. The team kept three.

### Where the numbers come from

Reading output back as the expected result is circular. Hand-computing a dozen figures is tedious and error-prone but possible at this size. The Python check is the middle path: independent logic, cheap to rerun. It does not remove the need for the one thing nobody can automate, which is to read a few rows by hand and see whether they make sense.

## The report they sent

After the fixes, the second answer was different. Of twelve inventory hosts, four were drifted by strict comparison, one was missing and one unknown host had appeared. Counting incidents per host rather than per joined row, the four drifted hosts had twelve incidents between them, an average of three per host, against eight incidents across seven clean hosts. The report said what that did and did not show. The `web-02` drift was probably a formatting artefact, and with it set aside by an explicit waiver the comparison was 2.67 per host over three drifted hosts against 1.5 over eight clean ones. Twenty incidents on twelve hosts was too little to support a patching budget on its own, and the timing was untested, because an incident before a drift appeared cannot have been caused by it. They recommended confirming the drift on the three hosts, finding out what `scratch-09` was, and re-running the same queries monthly so the next answer came from more rows.

The manager's idea survived in a weaker form. Neither extreme survived the discussion, and the pipeline they left behind (load, count rejects, three queries, one check) was reused in the next quarter on a larger export.

## Hands-on exercises

Run these in Lab A, in one shell, in order. The commands are written to be zsh and Bash compatible, none uses `exit`, `return` at top level, `set -e` or `set -u`, and each script prints a message and a non-zero code when it stops. Output below is from the run described at the top; `sqlite 3.53.1` on the load line will show your own version.

### Exercise 1: Make the workspace and the scripts

Create a private temporary directory and write four Python scripts into it. They are standard library only. Read each one before running it; they are short on purpose.

```bash
WORK="$(mktemp -d)"
case "${WORK:-}" in
  */tmp.*) echo "work dir: $WORK" ;;
  *) echo "stop: unexpected mktemp path: ${WORK:-<empty>}" >&2; unset WORK ;;
esac
mkdir -p "${WORK:?stop: no work dir}/bin" "${WORK:?}/data" "${WORK:?}/sql"

cat > "${WORK:?}/bin/gen.py" <<'EOF'
#!/usr/bin/env python3
"""Generate inventory.csv, snapshots.csv and incidents.csv with planted defects."""
import csv
import random
import sys
from datetime import datetime, timedelta
from pathlib import Path

SEED = 20261203
BASE = datetime(2026, 11, 1, 0, 0, 0)


def main() -> int:
    if len(sys.argv) != 2:
        print("usage: gen.py <output-dir>", file=sys.stderr)
        return 2
    out = Path(sys.argv[1])
    if not out.is_dir():
        print(f"not a directory: {out}", file=sys.stderr)
        return 2
    rng = random.Random(SEED)

    # host, role, env, expected_version, asset_tag
    inventory = [
        ("web-01", "web", "prod", "4.10", "00101"),
        ("web-02", "web", "prod", "4.10", "00102"),
        ("web-03", "web", "prod", "4.10", "00103"),
        ("WEB-04", "web", "prod", "4.10", "00104"),
        ("api-01", "api", "prod", "2.7", "00201"),
        ("api-02", "api", "prod", "2.7", "00202"),
        ("api-03", "api", "prod", "2.7", "00203"),
        ("db-01", "db", "prod", "15.4", "00301"),
        ("db-02", "db", "prod", "15.4", "00302"),
        ("cache-01", "cache", "prod", "7.2", "00401"),
        ("cache-02", "cache", "prod", "7.2", "00402"),
        ("batch-01", "batch", "stage", "1.9", "00501"),
    ]

    # snapshot_id, host as exported, day offset, hour, version
    plan = [
        ("web-01", 0, 2, "4.10"), ("web-01", 7, 2, "4.10"), ("web-01", 14, 2, "4.10"),
        ("web-02", 0, 2, "4.10"), ("web-02", 7, 2, "4.1"), ("web-02", 14, 2, "4.1"),
        ("web-03", 0, 2, "4.10"), ("web-03", 7, 2, "4.10"), ("web-03", 14, 2, "4.10"),
        ("WEB-04 ", 0, 2, "4.10"), ("web-04", 14, 2, "4.10"),
        ("api-01", 0, 3, "2.7"), ("api-01", 7, 3, "2.8"), ("api-01", 14, 3, "2.8"),
        ("api-02", 0, 3, "2.7"), ("api-02", 7, 3, "2.7"), ("api-02", 14, 3, "2.7"),
        ("api-03", 0, 3, "2.6"), ("api-03", 7, 3, "2.6"), ("api-03", 14, 3, "2.6"),
        ("db-01", 0, 4, "15.4"), ("db-01", 14, 4, "15.4"),
        ("db-02", 0, 4, "15.4"), ("db-02", 14, 4, "15.3"),
        ("cache-01", 0, 5, "7.2"), ("cache-01", 14, 5, "7.2"),
        ("cache-02", 0, 5, "7.2"), ("cache-02", 14, 5, "7.2"),
        ("scratch-09", 14, 6, "0.1"),
    ]
    snaps = []
    for i, (host, day, hour, ver) in enumerate(plan, start=1):
        ts = BASE + timedelta(days=day, hours=hour, minutes=rng.randint(0, 59), seconds=rng.randint(0, 59))
        snaps.append([1000 + i, host, ts.strftime("%Y-%m-%dT%H:%M:%SZ"), ver])
    # api-02 gets two snapshots with the same timestamp (tie), later id wins
    api02_last = [r for r in snaps if r[1] == "api-02"][-1]
    snaps.append([1100, "api-02", api02_last[2], "2.7"])
    # exact duplicate row
    snaps.append(list(snaps[0]))

    # incident host, day offset, hour, minutes to resolve (None = still open), severity
    inc_plan = [
        ("web-01", 1, 9, 35, 3), ("web-01", 9, 13, 50, 3), ("web-01", 16, 8, 45, 2),
        ("web-02", 8, 10, 190, 2), ("web-02", 10, 22, 240, 1), ("web-02", 10, 4, 125, 2), ("web-02", 15, 11, 300, 1),
        ("web-03", 3, 15, 25, 3),
        ("WEB-04", 5, 12, 40, 3),
        ("api-01", 8, 16, 160, 2), ("api-01", 11, 3, 95, 2), ("api-01", 15, 9, None, 1),
        ("api-02", 4, 14, 55, 3),
        ("api-03", 2, 7, 180, 2), ("api-03", 6, 18, 270, 1), ("api-03", 13, 1, 150, 2), ("api-03", 17, 12, None, 2),
        ("db-01", 6, 6, 70, 2),
        ("db-02", 15, 20, 210, 1),
        ("cache-01", 10, 11, 20, 3),
    ]
    incidents = []
    for i, (host, day, hour, mins, sev) in enumerate(inc_plan, start=1):
        opened = BASE + timedelta(days=day, hours=hour, minutes=rng.randint(0, 59))
        resolved = "" if mins is None else (opened + timedelta(minutes=mins)).strftime("%Y-%m-%dT%H:%M:%SZ")
        incidents.append([f"INC-{i:04d}", host, opened.strftime("%Y-%m-%dT%H:%M:%SZ"), resolved, sev])

    with (out / "inventory.csv").open("w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["host", "role", "env", "expected_version", "asset_tag"])
        w.writerows(inventory)
    with (out / "snapshots.csv").open("w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["snapshot_id", "host", "observed_at", "version"])
        w.writerows(snaps)
    with (out / "incidents.csv").open("w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["incident_id", "host", "opened_at", "resolved_at", "severity"])
        w.writerows(incidents)
    print(f"wrote inventory.csv ({len(inventory)} rows), snapshots.csv ({len(snaps)} rows), incidents.csv ({len(incidents)} rows)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
EOF

cat > "${WORK:?}/bin/load.py" <<'EOF'
#!/usr/bin/env python3
"""Load the three CSVs into a new SQLite file with explicit STRICT types."""
import csv
import sqlite3
import sys
from pathlib import Path

MIN_VERSION = (3, 39, 0)  # STRICT tables need 3.37, FULL OUTER JOIN needs 3.39

SCHEMA = """
CREATE TABLE inventory (
  host             TEXT PRIMARY KEY,
  role             TEXT NOT NULL,
  env              TEXT NOT NULL,
  expected_version TEXT NOT NULL,
  asset_tag        TEXT NOT NULL
) STRICT;
CREATE TABLE snapshots (
  snapshot_id INTEGER PRIMARY KEY,
  host_raw    TEXT NOT NULL,
  host        TEXT NOT NULL,
  observed_at TEXT NOT NULL,
  version     TEXT NOT NULL
) STRICT;
CREATE TABLE incidents (
  incident_id TEXT PRIMARY KEY,
  host_raw    TEXT NOT NULL,
  host        TEXT NOT NULL,
  opened_at   TEXT NOT NULL,
  resolved_at TEXT,
  severity    INTEGER NOT NULL
) STRICT;
"""


def key(raw: str) -> str:
    return raw.strip().lower()


def rows(path: Path):
    with path.open(newline="") as f:
        yield from csv.DictReader(f)


def main() -> int:
    if len(sys.argv) != 3:
        print("usage: load.py <csv-dir> <new-db-file>", file=sys.stderr)
        return 2
    src, dbfile = Path(sys.argv[1]), Path(sys.argv[2])
    if dbfile.exists():
        print(f"refusing to overwrite {dbfile}", file=sys.stderr)
        return 2
    if sqlite3.sqlite_version_info < MIN_VERSION:
        print(f"SQLite {sqlite3.sqlite_version} is older than {MIN_VERSION}; stop here", file=sys.stderr)
        return 1
    print(f"sqlite {sqlite3.sqlite_version}")
    con = sqlite3.connect(dbfile)
    con.executescript(SCHEMA)
    skipped = {"inventory": 0, "snapshots": 0, "incidents": 0}
    with con:
        for r in rows(src / "inventory.csv"):
            try:
                con.execute("INSERT INTO inventory VALUES (?,?,?,?,?)",
                            (key(r["host"]), r["role"], r["env"], r["expected_version"], r["asset_tag"]))
            except sqlite3.IntegrityError as e:
                skipped["inventory"] += 1
                print(f"skipped inventory row {r['host']!r}: {e}", file=sys.stderr)
        for r in rows(src / "snapshots.csv"):
            try:
                con.execute("INSERT INTO snapshots VALUES (?,?,?,?,?)",
                            (int(r["snapshot_id"]), r["host"], key(r["host"]), r["observed_at"], r["version"]))
            except sqlite3.IntegrityError as e:
                skipped["snapshots"] += 1
                print(f"skipped snapshot {r['snapshot_id']}: {e}", file=sys.stderr)
        for r in rows(src / "incidents.csv"):
            resolved = r["resolved_at"] if r["resolved_at"] != "" else None
            try:
                con.execute("INSERT INTO incidents VALUES (?,?,?,?,?,?)",
                            (r["incident_id"], r["host"], key(r["host"]), r["opened_at"], resolved, int(r["severity"])))
            except sqlite3.IntegrityError as e:
                skipped["incidents"] += 1
                print(f"skipped incident {r['incident_id']}: {e}", file=sys.stderr)
    for t in ("inventory", "snapshots", "incidents"):
        n = con.execute(f"SELECT count(*) FROM {t}").fetchone()[0]
        print(f"{t}: loaded {n}, skipped {skipped[t]}")
    con.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
EOF

cat > "${WORK:?}/bin/q.py" <<'EOF'
#!/usr/bin/env python3
"""Run one SQL statement (or a file with -f) against a database opened read-only."""
import sqlite3
import sys
from pathlib import Path


def main() -> int:
    if len(sys.argv) != 3 or not Path(sys.argv[1]).is_file():
        print("usage: q.py <existing-db-file> <sql-text | @file.sql>", file=sys.stderr)
        return 2
    sql = sys.argv[2]
    if sql.startswith("@"):
        sql = Path(sql[1:]).read_text()
    con = sqlite3.connect(f"file:{sys.argv[1]}?mode=ro", uri=True)
    cur = con.execute(sql)
    cols = [d[0] for d in cur.description] if cur.description else []
    data = [["NULL" if v is None else str(v) for v in row] for row in cur.fetchall()]
    widths = [max(len(c), *(len(r[i]) for r in data)) if data else len(c) for i, c in enumerate(cols)]
    print("  ".join(c.ljust(w) for c, w in zip(cols, widths)).rstrip())
    print("  ".join("-" * w for w in widths))
    for r in data:
        print("  ".join(v.ljust(w) for v, w in zip(r, widths)).rstrip())
    print(f"({len(data)} rows)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
EOF

cat > "${WORK:?}/bin/check.py" <<'EOF'
#!/usr/bin/env python3
"""Recompute the lesson's answers from the CSVs with plain Python and compare with the SQL output."""
import csv
import sqlite3
import sys
from datetime import datetime
from pathlib import Path

FMT = "%Y-%m-%dT%H:%M:%SZ"


def load(path: Path) -> list[dict]:
    with path.open(newline="") as f:
        return list(csv.DictReader(f))


def norm(h: str) -> str:
    return h.strip().lower()


def main() -> int:
    if len(sys.argv) != 4:
        print("usage: check.py <csv-dir> <db-file> <sql-dir>", file=sys.stderr)
        return 2
    d, dbfile, sqld = Path(sys.argv[1]), sys.argv[2], Path(sys.argv[3])
    inv = {norm(r["host"]): r for r in load(d / "inventory.csv")}
    seen_ids: set[str] = set()
    snaps = []
    for r in load(d / "snapshots.csv"):
        if r["snapshot_id"] in seen_ids:
            continue
        seen_ids.add(r["snapshot_id"])
        snaps.append((norm(r["host"]), r["observed_at"], int(r["snapshot_id"]), r["version"]))
    incs = load(d / "incidents.csv")

    latest: dict[str, tuple] = {}
    for host, ts, sid, ver in snaps:
        if host not in latest or (ts, sid) > (latest[host][0], latest[host][1]):
            latest[host] = (ts, sid, ver)

    expected_drift = set()
    for host, row in inv.items():
        if host not in latest:
            expected_drift.add((host, row["expected_version"], "NULL", "missing"))
        elif latest[host][2] != row["expected_version"]:
            expected_drift.add((host, row["expected_version"], latest[host][2], "drifted"))
    for host in latest:
        if host not in inv:
            expected_drift.add((host, "NULL", latest[host][2], "unknown"))

    role_stats: dict[str, list] = {}
    for r in incs:
        role = inv[norm(r["host"])]["role"]
        s = role_stats.setdefault(role, [0, 0, []])
        s[0] += 1
        if r["resolved_at"] == "":
            s[1] += 1
        else:
            delta = datetime.strptime(r["resolved_at"], FMT) - datetime.strptime(r["opened_at"], FMT)
            s[2].append(delta.total_seconds() / 3600)
    expected_roles = {
        (role, str(n), str(op), f"{round(sum(h) / len(h), 2)}")
        for role, (n, op, h) in role_stats.items() if n >= 2
    }

    con = sqlite3.connect(f"file:{dbfile}?mode=ro", uri=True)
    failures = 0

    def compare(name: str, got: set, want: set) -> None:
        nonlocal failures
        if got == want:
            print(f"PASS {name}: {len(got)} rows agree")
        else:
            failures += 1
            print(f"FAIL {name}: only in SQL {sorted(got - want)}; only in Python {sorted(want - got)}")

    def run(sqlfile: str) -> list[tuple]:
        return con.execute((sqld / sqlfile).read_text()).fetchall()

    got = {tuple("NULL" if v is None else str(v) for v in row) for row in run("drift.sql")}
    compare("drift", got, expected_drift)
    got = {tuple("NULL" if v is None else str(v) for v in row) for row in run("roles.sql")}
    compare("roles", got, expected_roles)
    got = {(row[0], str(row[1]), row[3]) for row in run("latest.sql")}
    compare("latest", got, {(h, str(v[1]), v[2]) for h, v in latest.items()})
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
EOF

sq() { python3 "${WORK:?}/bin/q.py" "${WORK:?}/lab.db" "$@"; }
sqf() { python3 "${WORK:?}/bin/q.py" "${WORK:?}/lab.db" "@${WORK:?}/sql/${1:?usage: sqf FILE.sql}"; }
ls "${WORK:?}/bin"
```

Expected output (the first line is your own path):

```text
work dir: /tmp/tmp.k3X9aQ2mWz
check.py
gen.py
load.py
q.py
```

If you see something else: `stop: unexpected mktemp path` means your system's temporary directory looks different; the guard unsets `WORK`, so the `mkdir` and every later command fail on `${WORK:?}` instead of writing somewhere unplanned, and the cleanup in exercise 11 has nothing to delete (remove the directory it printed by hand after checking it). If a script is missing, the heredoc was cut short, so check that each `EOF` starts at the beginning of its line.

`q.py` opens the database with `mode=ro`, so a typo that writes can only fail. `load.py` refuses to overwrite an existing file and refuses to run below SQLite 3.39.

### Exercise 2: Generate the data and check the line counts

```bash
python3 "${WORK:?}/bin/gen.py" "${WORK:?}/data" && wc -l "${WORK:?}"/data/*.csv
```

Expected output:

```text
wrote inventory.csv (12 rows), snapshots.csv (31 rows), incidents.csv (20 rows)
  21 /tmp/tmp.k3X9aQ2mWz/data/incidents.csv
  13 /tmp/tmp.k3X9aQ2mWz/data/inventory.csv
  32 /tmp/tmp.k3X9aQ2mWz/data/snapshots.csv
  66 total
```

Each file has one more line than rows, because of the header. Keep that arithmetic: after loading, the database counts have to reconcile with it, and any gap must be accounted for by a rejected-row message. If you see something else: a different count means the generator was edited, so regenerate from a fresh copy.

### Exercise 3: Load, and read what the loader says

```bash
python3 "${WORK:?}/bin/load.py" "${WORK:?}/data" "${WORK:?}/lab.db"
```

Expected output:

```text
sqlite 3.53.1
skipped snapshot 1001: UNIQUE constraint failed: snapshots.snapshot_id
inventory: loaded 12, skipped 0
snapshots: loaded 30, skipped 1
incidents: loaded 20, skipped 0
```

Thirty-one snapshot rows minus one duplicate is thirty. The skip message goes to the error stream, so in a pipeline you would notice it. If you see something else: `refusing to overwrite` means `lab.db` exists, so delete it from your own `$WORK` and retry. A version message means your SQLite is older than 3.39; stop, because the later queries will fail in confusing ways, and either upgrade the Python build or switch the full join to the two-left-joins form described above.

### Exercise 4: Count what was wrong with the data

Before analysing anything, measure the damage. These counts are your load report.

```bash
cat > "${WORK:?}/sql/counts.sql" <<'EOF'
SELECT 'snapshots_not_in_inventory' AS what, count(*) AS n FROM snapshots WHERE host NOT IN (SELECT host FROM inventory)
UNION ALL
SELECT 'snapshots_host_normalised', count(*) FROM snapshots WHERE host <> host_raw
UNION ALL
SELECT 'incidents_host_normalised', count(*) FROM incidents WHERE host <> host_raw
UNION ALL
SELECT 'incidents_not_in_inventory', count(*) FROM incidents WHERE host NOT IN (SELECT host FROM inventory)
UNION ALL
SELECT 'incidents_still_open', count(*) FROM incidents WHERE resolved_at IS NULL
UNION ALL
SELECT 'naive_join_rows', count(*) FROM snapshots s JOIN inventory i ON i.host = s.host_raw
UNION ALL
SELECT 'normalised_join_rows', count(*) FROM snapshots s JOIN inventory i ON i.host = s.host
EOF
sqf counts.sql
sq "SELECT count(*) AS empty_string_resolved FROM incidents WHERE resolved_at = ''"
```

Expected output:

```text
what                        n
--------------------------  --
snapshots_not_in_inventory  1
snapshots_host_normalised   1
incidents_host_normalised   1
incidents_not_in_inventory  0
incidents_still_open        2
naive_join_rows             28
normalised_join_rows        29
(7 rows)
empty_string_resolved
---------------------
0
(1 rows)
```

The last two rows of the first table are the first mistake in numbers. Joining snapshots to inventory on the raw host text matches 28 rows; on the normalised key it matches 29. The single row that differs is lost here because only one side of the join is raw; a raw-to-raw join, like the spreadsheet's, would have lost both `web-04` snapshots. If you see something else: a `naive_join_rows` equal to the normalised one means the host-name defects were not generated, so regenerate.

### Exercise 5: Latest snapshot per host

```bash
cat > "${WORK:?}/sql/latest.sql" <<'EOF'
WITH ranked AS (
  SELECT host, snapshot_id, observed_at, version,
         ROW_NUMBER() OVER (PARTITION BY host ORDER BY observed_at DESC, snapshot_id DESC) AS rn
  FROM snapshots)
SELECT host, snapshot_id, observed_at, version FROM ranked WHERE rn = 1 ORDER BY host
EOF
sqf latest.sql
```

Expected output:

```text
host        snapshot_id  observed_at           version
----------  -----------  --------------------  -------
api-01      1014         2026-11-15T03:19:11Z  2.8
api-02      1100         2026-11-15T03:33:08Z  2.7
api-03      1020         2026-11-15T03:48:33Z  2.6
cache-01    1026         2026-11-15T05:18:50Z  7.2
cache-02    1028         2026-11-15T05:17:55Z  7.2
db-01       1022         2026-11-15T04:28:00Z  15.4
db-02       1024         2026-11-15T04:36:28Z  15.3
scratch-09  1029         2026-11-15T06:21:58Z  0.1
web-01      1003         2026-11-15T02:11:19Z  4.10
web-02      1006         2026-11-15T02:57:23Z  4.1
web-03      1009         2026-11-15T02:34:27Z  4.10
web-04      1011         2026-11-15T02:44:47Z  4.10
(12 rows)
```

Twelve hosts, with `batch-01` absent and `scratch-09` present. Note `api-02`: snapshots 1100 and the earlier one share a timestamp, and the tiebreaker picks 1100. To see why the tiebreaker matters, copy the file, delete `, snapshot_id DESC` and rerun. With this data both tied rows carry the same version, so the visible output may not change at all, which is exactly what makes the missing tiebreaker dangerous: it stays harmless until the day the two rows disagree. If you see something else: eleven rows means the normalisation did not happen at load, and `web-04` has split into two hosts.

### Exercise 6: Drift in three buckets

```bash
cat > "${WORK:?}/sql/drift.sql" <<'EOF'
WITH ranked AS (
  SELECT host, version,
         ROW_NUMBER() OVER (PARTITION BY host ORDER BY observed_at DESC, snapshot_id DESC) AS rn
  FROM snapshots),
latest AS (SELECT host, version FROM ranked WHERE rn = 1)
SELECT coalesce(i.host, l.host) AS host,
       i.expected_version AS expected, l.version AS observed,
       CASE WHEN l.host IS NULL THEN 'missing'
            WHEN i.host IS NULL THEN 'unknown'
            WHEN i.expected_version <> l.version THEN 'drifted'
            ELSE 'ok' END AS state
FROM inventory i FULL OUTER JOIN latest l ON l.host = i.host
WHERE l.host IS NULL OR i.host IS NULL OR i.expected_version <> l.version
ORDER BY state, host
EOF
sqf drift.sql
```

Expected output:

```text
host        expected  observed  state
----------  --------  --------  -------
api-01      2.7       2.8       drifted
api-03      2.7       2.6       drifted
db-02       15.4      15.3      drifted
web-02      4.10      4.1       drifted
batch-01    1.9       NULL      missing
scratch-09  NULL      0.1       unknown
(6 rows)
```

`web-02` is the doubtful one: `4.10` against `4.1`. The query reports it, because text equality says they differ, and the report decides what to do about it. Rows are sorted by state, and the states sort alphabetically, so the order is not severity. If you see something else: fewer rows usually means a join type was changed, since an inner join cannot show missing or unknown hosts.

### Exercise 7: Joins that multiply, and the fix

```bash
cat > "${WORK:?}/sql/fanout.sql" <<'EOF'
SELECT i.role,
       count(*) AS naive_count,
       count(DISTINCT n.incident_id) AS distinct_count
FROM inventory i
JOIN snapshots s ON s.host = i.host
JOIN incidents n ON n.host = i.host
GROUP BY i.role ORDER BY i.role
EOF
cat > "${WORK:?}/sql/fixed.sql" <<'EOF'
WITH per_host AS (SELECT host, count(*) AS n FROM incidents GROUP BY host)
SELECT i.role, sum(coalesce(p.n, 0)) AS incidents
FROM inventory i LEFT JOIN per_host p ON p.host = i.host
GROUP BY i.role ORDER BY i.role
EOF
sqf fanout.sql
sqf fixed.sql
```

Expected output:

```text
role   naive_count  distinct_count
-----  -----------  --------------
api    25           8
cache  2            1
db     4            2
web    26           9
(4 rows)
role   incidents
-----  ---------
api    8
batch  0
cache  1
db     2
web    9
(5 rows)
```

The naive count for web is 26, the true number is 9. The fixed query also shows `batch` with zero incidents, which the inner joins hid entirely. The 20 incidents total is the sum of the second table's column; check it. If you see something else: `batch` missing from the second table means the join was written as an inner join.

### Exercise 8: Per-role figures, version changes and a running count

```bash
cat > "${WORK:?}/sql/roles.sql" <<'EOF'
SELECT i.role, count(*) AS incidents,
       sum(n.resolved_at IS NULL) AS still_open,
       round(avg((julianday(n.resolved_at) - julianday(n.opened_at)) * 24), 2) AS mttr_hours
FROM incidents n JOIN inventory i ON i.host = n.host
GROUP BY i.role HAVING count(*) >= 2
ORDER BY incidents DESC, i.role
EOF
cat > "${WORK:?}/sql/changes.sql" <<'EOF'
WITH s AS (
  SELECT host, observed_at, version,
         LAG(version) OVER (PARTITION BY host ORDER BY observed_at, snapshot_id) AS prev
  FROM snapshots)
SELECT host, prev AS from_version, version AS to_version, observed_at
FROM s WHERE prev IS NOT NULL AND prev <> version ORDER BY host, observed_at
EOF
cat > "${WORK:?}/sql/running.sql" <<'EOF'
SELECT incident_id, date(opened_at) AS day,
       count(*) OVER (ORDER BY date(opened_at), incident_id
                      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS rows_frame,
       count(*) OVER (ORDER BY date(opened_at)) AS default_frame
FROM incidents WHERE host = 'web-02' ORDER BY incident_id
EOF
sqf roles.sql
sqf changes.sql
sqf running.sql
```

Expected output:

```text
role  incidents  still_open  mttr_hours
----  ---------  ----------  ----------
web   9          0           1.94
api   8          2           2.53
db    2          0           2.33
(3 rows)
host    from_version  to_version  observed_at
------  ------------  ----------  --------------------
api-01  2.7           2.8         2026-11-08T03:47:27Z
db-02   15.4          15.3        2026-11-15T04:36:28Z
web-02  4.10          4.1         2026-11-08T02:05:34Z
(3 rows)
incident_id  day         rows_frame  default_frame
-----------  ----------  ----------  -------------
INC-0004     2026-11-09  1           1
INC-0005     2026-11-11  2           3
INC-0006     2026-11-11  3           3
INC-0007     2026-11-16  4           4
(4 rows)
```

Cache is missing from the first table because `HAVING count(*) >= 2` removed it (it has one incident). The API role's mean is over six resolved incidents, not eight. In the third table the two incidents on the 11th get 3 and 3 from the default frame and 2 and 3 from the `ROWS` frame. The second table shows that `db-02` changed on the most recent snapshot, a downgrade, and that `api-01` and `web-02` changed a week earlier. If you see something else: mean values that differ in the last digit usually mean `round()` was dropped or the unit factor `* 24` was lost.

### Exercise 9: Do drifted hosts have more incidents, and what do the pitfalls look like

```bash
cat > "${WORK:?}/sql/bydrift.sql" <<'EOF'
WITH ranked AS (
  SELECT host, version,
         ROW_NUMBER() OVER (PARTITION BY host ORDER BY observed_at DESC, snapshot_id DESC) AS rn
  FROM snapshots),
waived(host) AS (VALUES ('web-02')),
state AS (
  SELECT i.host,
         CASE WHEN l.host IS NULL THEN 'missing'
              WHEN i.expected_version <> l.version
               AND i.host NOT IN (SELECT host FROM waived) THEN 'drifted'
              ELSE 'ok' END AS state
  FROM inventory i
  LEFT JOIN (SELECT host, version FROM ranked WHERE rn = 1) l ON l.host = i.host)
SELECT s.state, count(DISTINCT s.host) AS hosts, count(n.incident_id) AS incidents,
       round(1.0 * count(n.incident_id) / count(DISTINCT s.host), 2) AS per_host
FROM state s LEFT JOIN incidents n ON n.host = s.host
GROUP BY s.state ORDER BY s.state
EOF
sqf bydrift.sql
sq "SELECT 7/2 AS int_div, 7/2.0 AS real_div, NULL = NULL AS eq_null, (SELECT count(*) FROM inventory WHERE host NOT IN (SELECT NULL)) AS not_in_null"

python3 - <<'EOF'
import sqlite3
c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE loose (a INTEGER)")
c.execute("INSERT INTO loose VALUES ('00123')")
print("integer affinity:", c.execute("SELECT a, typeof(a) FROM loose").fetchall())
c.execute("CREATE TABLE r (v REAL)")
c.execute("INSERT INTO r VALUES ('4.10')")
print("real affinity:   ", c.execute("SELECT v FROM r").fetchall())
c.execute("CREATE TABLE strict_t (a INTEGER) STRICT")
c.execute("INSERT INTO strict_t VALUES ('00123')")
print("strict, digits:  ", c.execute("SELECT a FROM strict_t").fetchall())
try:
    c.execute("INSERT INTO strict_t VALUES ('abc')")
except sqlite3.Error as e:
    print("strict, garbage: ", e)
EOF
```

Expected output:

```text
state    hosts  incidents  per_host
-------  -----  ---------  --------
drifted  3      8          2.67
missing  1      0          0.0
ok       8      12         1.5
(3 rows)
int_div  real_div  eq_null  not_in_null
-------  --------  -------  -----------
3        3.5       NULL     0
(1 rows)
integer affinity: [(123, 'integer')]
real affinity:    [(4.1,)]
strict, digits:   [(123,)]
strict, garbage:  cannot store TEXT value in INTEGER column strict_t.a
```

The first table is the drift question with `web-02` waived, which is the version in the report. Replace `('web-02')` with `('')`, a host that does not exist (do not use `NULL`: `NOT IN` against a set holding `NULL` is never true, so every host would count as ok), and the numbers become 4 hosts, 12 incidents, 3.0 against 7 hosts, 8 incidents, 1.14, which you should reproduce. Then read the pitfall lines: integer division gives 3, a comparison with `NULL` is `NULL` and never true, and `NOT IN` against a set containing `NULL` returns nothing at all, so the count is 0 even though no inventory host is `NULL`. `STRICT` rejects text it cannot convert but still turns `'00123'` into `123`, and `REAL` loses the trailing zero. If you see something else: an error saying `STRICT` is not recognised means a SQLite older than 3.37.

### Exercise 10: Check the answers against plain Python, then break the data on purpose

```bash
python3 "${WORK:?}/bin/check.py" "${WORK:?}/data" "${WORK:?}/lab.db" "${WORK:?}/sql"; echo "check exit: $?"
```

Expected output:

```text
PASS drift: 6 rows agree
PASS roles: 3 rows agree
PASS latest: 12 rows agree
check exit: 0
```

Now change one fact in a copy of the data: make `api-01`'s latest observed version equal to its expected one. The script rewrites the copy with the `csv` module, so it is safe against the file's line endings.

```bash
cp -R "${WORK:?}/data" "${WORK:?}/data2"
python3 - "${WORK:?}/data2/snapshots.csv" <<'EOF'
import csv
import sys

path = sys.argv[1]
with open(path, newline="") as f:
    rows = list(csv.reader(f))
changed = 0
for row in rows[1:]:
    if row[0] == "1014":
        row[3] = "2.7"
        changed += 1
if changed != 1:
    print(f"expected to change exactly one row, changed {changed}", file=sys.stderr)
    sys.exit(1)
with open(path, "w", newline="") as f:
    csv.writer(f).writerows(rows)
print("changed snapshot 1014 to version 2.7")
EOF
python3 "${WORK:?}/bin/load.py" "${WORK:?}/data2" "${WORK:?}/lab2.db" > /dev/null
python3 "${WORK:?}/bin/q.py" "${WORK:?}/lab2.db" "@${WORK:?}/sql/drift.sql"
python3 "${WORK:?}/bin/check.py" "${WORK:?}/data2" "${WORK:?}/lab2.db" "${WORK:?}/sql"; echo "check exit: $?"
python3 "${WORK:?}/bin/check.py" "${WORK:?}/data2" "${WORK:?}/lab.db" "${WORK:?}/sql"; echo "check exit: $?"
```

Expected output:

```text
changed snapshot 1014 to version 2.7
host        expected  observed  state
----------  --------  --------  -------
api-03      2.7       2.6       drifted
db-02       15.4      15.3      drifted
web-02      4.10      4.1       drifted
batch-01    1.9       NULL      missing
scratch-09  NULL      0.1       unknown
(5 rows)
PASS drift: 5 rows agree
PASS roles: 3 rows agree
PASS latest: 12 rows agree
check exit: 0
FAIL drift: only in SQL [('api-01', '2.7', '2.8', 'drifted')]; only in Python []
PASS roles: 3 rows agree
FAIL latest: only in SQL [('api-01', '1014', '2.8')]; only in Python [('api-01', '1014', '2.7')]
check exit: 1
```

The drift list lost `api-01`, as it should, and the Python check agreed with the new database. The last command deliberately compares the changed CSV with the old database, and it must fail: the data moved, the SQL on stale data did not, and the disagreement is visible. That disagreement is the check doing its job. If you see something else: `expected to change exactly one row` means the generator output changed, so use the exercise 2 data. A rerun needs `lab2.db` and `data2` removed first, or the load is refused and `cp -R` nests the copy as `data2/data`. The loader's skip message for the duplicate snapshot appears on the error stream before the queries.

### Exercise 11: Clean up

Remove only the temporary directory this lesson created, and only if the path looks like one.

```bash
case "${WORK:-}" in */tmp.*) [ -d "$WORK" ] && rm -rf -- "${WORK:?}" && echo "removed work dir" ;; *) echo "WORK is not a mktemp path; not removing anything" >&2 ;; esac
unset -f sq sqf
unset WORK
```

Expected output:

```text
removed work dir
```

If you see something else: in a new shell `WORK` is empty and nothing is removed, so delete the directory from exercise 1 by hand.

## Common mistakes

- Joining on a key you have not normalised or counted. Whitespace and case drop rows without an error. Count the unmatched rows on every load and print the number.
- Counting rows after a join to more than one many-sided table. Aggregate each side to one row per key first, then join.
- Storing identifiers and versions in `INTEGER` or `REAL` columns. Leading zeros and trailing zeros are information. Use `TEXT`.
- Writing `= NULL` or `NOT IN (subquery)` where the subquery can return `NULL`. Use `IS NULL`, `NOT EXISTS` or a filter inside the subquery.
- Trusting `ROW_NUMBER` without a unique tiebreaker, so a re-run on the same data can pick a different row.
- Reading a running total across tied rows without knowing the default frame is `RANGE`.
- Averaging time to resolve over resolved rows only and not saying how many are open.
- Treating the output of the query as the expected answer. Recompute it independently or you only test that the query is consistent with itself.
- Dividing integers and getting `3` for `7/2`. Multiply by `1.0`.
- Concluding cause from a dozen hosts. Report the numbers, the sample size and the direction you could not test.

## Check your understanding

1. The inventory has `WEB-04` and a snapshot says `web-04 `. What does an inner join on the raw text do, and what should the loader report?
2. Why does `SELECT ... WHERE ROW_NUMBER() OVER (...) = 1` fail, and what is the usual rewrite?
3. Two snapshots for one host have identical timestamps. How does a query pick the latest deterministically?
4. A `NOT IN (SELECT host FROM other)` returns no rows even though many hosts clearly differ. What is the most likely cause?
5. Why is `STRICT` not enough to protect `00123`?
6. Why does `count(*)` over a join of inventory, snapshots and incidents overstate incidents, and how do you fix it?
7. Name two things this lab cannot tell you about a production inventory.

> [!question]- Answers
>
> 1. It drops every row for that host, with no error, so the host looks missing on one side. The load report from exercise 4 shows how many keys were normalised, and the analysis should print how many rows are unmatched.
> 2. Window functions are evaluated after `WHERE`, so the filter cannot see them. Compute the number in a subquery or CTE and filter in the outer query.
> 3. Add a unique column as a second sort key, such as the snapshot ID, in the window's `ORDER BY`.
> 4. The subquery contains a `NULL`. A comparison with `NULL` is never true, so `NOT IN` returns nothing. Filter the `NULL`s out or use `NOT EXISTS`.
> 5. `STRICT` rejects text it cannot convert to the column's type, but text that looks like an integer is still converted, so `'00123'` becomes `123`. Use a `TEXT` column.
> 6. Each snapshot is paired with each incident for the host, so rows multiply. Aggregate each table to one row per host before joining, or count distinct IDs as a patch.
> 7. Any two of: data volume and plan changes, real encodings and field quirks, what the inventory's fields mean to their owners, concurrent writers and permissions, and whether a correlation is causal.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/reading-packet-captures-with-tcpdump-in-a-lab|Career 46: Reading packet captures in a lab, line by line]]. Next optional lesson: [[learn/regular-expressions-for-operators-without-footguns|Career 48: Regular expressions for operators without the footguns]].

Related reading: [[learn/a-backup-and-restore-drill-in-a-lab|Career 42: A backup and restore drill in a lab]] for SQLite's own write-ahead log, the backup API and `integrity_check`, which this lesson leaves alone; [[learn/rehearsing-a-zero-downtime-schema-migration|Career 21: Rehearsing a zero-downtime schema migration]] for a different engine and a different kind of change; [[learn/capacity-and-load-reasoning-with-measurements|Career 20: Capacity and load reasoning with measurements]] for producing CSV from the shell; [[ai/validating-generated-sql-before-execution]] and [[ai/ai-assisted-database-migration-review]] if a model wrote any of the SQL you are about to run. Back to [[learn/index|the learning path]].

## Sources

- SQLite documentation, Window Functions (https://www.sqlite.org/windowfunctions.html): the window syntax, default frame and the version that introduced them.
- SQLite documentation, Datatypes In SQLite (https://www.sqlite.org/datatype3.html): type affinity and how values are converted on insert.
- SQLite documentation, STRICT Tables (https://www.sqlite.org/stricttables.html): what strict typing accepts and rejects.
- SQLite documentation, Date And Time Functions (https://www.sqlite.org/lang_datefunc.html): `julianday()` and ISO 8601 text.
- SQLite documentation, NULL Handling in SQLite (https://www.sqlite.org/nulls.html): comparisons with `NULL`.
- SQLite documentation, SELECT (https://www.sqlite.org/lang_select.html): join syntax, including `FULL OUTER JOIN`, and the release history (https://www.sqlite.org/changes.html) for the versions that added them.
- SQLite documentation, Command Line Shell For SQLite (https://www.sqlite.org/cli.html): `.import`, `--csv` and `--skip`.
- Python documentation, `sqlite3` (https://docs.python.org/3/library/sqlite3.html) and `csv` (https://docs.python.org/3/library/csv.html).

The sources were not re-checked on 2026-12-03.

## Related

- [[learn/text-and-data-tools]]
- [[learn/python-for-ops]]
- [[learn/a-backup-and-restore-drill-in-a-lab]]
- [[learn/metrics-that-lie-averages-percentiles-and-cardinality]]
