---
title: "Which lock does your ALTER TABLE take? Measured on PostgreSQL 15 to 19"
description: The lock, the rewrite and the full-table read for more than 50 schema changes, measured on real servers, and the patterns that keep the strong locks short.
date: 2026-12-25
author: Richie Varghese
tags:
  - postgresql
  - locks
  - migrations
draft: false
---

Most schema changes finish in milliseconds. The danger is rarely the work itself. It is the lock.

An `ALTER TABLE` that needs an `ACCESS EXCLUSIVE` lock has to wait until every open transaction that touched the table is done. While it waits, every new query on that table, plain `SELECT`s included, queues behind it. So a change that takes 2 ms can stop your application for as long as your slowest open transaction.

Before a migration runs, I want three answers for each statement: which lock it takes, whether it writes the table again, and whether it reads every row while holding the lock. The [ALTER TABLE documentation](https://www.postgresql.org/docs/current/sql-altertable.html) has most of these answers, spread across the page. I wanted them in one table, checked against real servers, so I measured them.

## How I measured

I ran each statement on PostgreSQL 15.20, 16.16, 17.12, 18.7 and 19.0, using the official Docker images. The test table had 500 rows, indexes, a foreign key, a trigger, a stored generated column and an identity column, next to a partitioned table. Each statement ran inside a transaction, and then I read three things before rolling back:

- **Lock:** the strongest mode the session held on each table, from `pg_locks`.
- **Rewrite:** whether `pg_relation_filenode()` changed. New files mean the table was written again.
- **Reads every row:** whether `seq_scan` in `pg_stat_xact_all_tables` went up.

Two statements refuse to run in a transaction, `CREATE INDEX CONCURRENTLY` and `DETACH PARTITION ... CONCURRENTLY`. For those, another session held a lock that made them wait, and I read their locks from `pg_locks` while they waited.

**Every result was the same on all five versions.** Statements that only exist in newer versions were run only there.

You can check any row yourself on a test database:

```sql
BEGIN;
ALTER TABLE orders ADD COLUMN note text;

SELECT relation::regclass, mode
FROM pg_locks
WHERE pid = pg_backend_pid() AND locktype = 'relation';

ROLLBACK;
```

You also get a row for `pg_locks` itself, from the query. The row for your table is the one that matters.

## Three lock modes matter for migrations

PostgreSQL has eight table-level lock modes, listed in [Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html). For schema changes you mostly meet three:

- **ACCESS EXCLUSIVE:** everything waits, including plain `SELECT`.
- **SHARE ROW EXCLUSIVE** and **SHARE:** reads go on, but `INSERT`, `UPDATE` and `DELETE` wait.
- **SHARE UPDATE EXCLUSIVE:** reads and writes go on. Only other schema changes, `VACUUM`, `ANALYZE` and index builds wait.

## The queue: why a fast change can stop your app

Here is the problem in three sessions, measured on PostgreSQL 19:

1. Session A opens a transaction and reads the table, then stays open.
2. Session B runs `ALTER TABLE t ADD COLUMN x int` and waits for `AccessExclusiveLock`.
3. Session C runs `SELECT count(*) FROM t` and waits too.

`pg_blocking_pids()` shows that C is blocked by B, not by A. C's lock does not conflict with A's, but it is queued behind B's request. Every query that arrives after B joins that queue until A finishes.

The fix is to give the migration a short `lock_timeout` and retry:

```sql
SET lock_timeout = '2s';
ALTER TABLE orders ADD COLUMN note text;
-- ERROR:  canceling statement due to lock timeout
```

A failed attempt costs your application two seconds of waiting, not an outage. Retry it a few times, a few seconds apart. It also helps to look for old transactions before you start:

```sql
SELECT pid, now() - xact_start AS open_for, state, left(query, 60) AS query
FROM pg_stat_activity
WHERE xact_start < now() - interval '1 minute'
ORDER BY xact_start;
```

## The table

**Lock** is on the table being altered unless the cell names another table. **Rewrites** means the table got new data files. **Reads all rows** means a sequential scan of the table while the lock is held. When one statement has several subcommands, it takes the strongest lock any of them needs.

<div class="table-wrap">

| Statement | Lock | Rewrites | Reads all rows |
| --- | --- | --- | --- |
| `ADD COLUMN x int` | ACCESS EXCLUSIVE | No | No |
| `ADD COLUMN x int DEFAULT 5` | ACCESS EXCLUSIVE | No | No |
| `ADD COLUMN x int NOT NULL DEFAULT 5` | ACCESS EXCLUSIVE | No | No |
| `ADD COLUMN x timestamptz DEFAULT now()` | ACCESS EXCLUSIVE | No | No |
| `ADD COLUMN x timestamptz DEFAULT clock_timestamp()` | ACCESS EXCLUSIVE | Yes | Yes |
| `ADD COLUMN x uuid DEFAULT gen_random_uuid()` | ACCESS EXCLUSIVE | Yes | Yes |
| `ADD COLUMN x uuid DEFAULT uuidv7()` (18+) | ACCESS EXCLUSIVE | Yes | Yes |
| `ADD COLUMN x bigserial` | ACCESS EXCLUSIVE | Yes | Yes |
| `ADD COLUMN x int GENERATED ALWAYS AS IDENTITY` | ACCESS EXCLUSIVE | Yes | Yes |
| `ADD COLUMN x int GENERATED ALWAYS AS (n + 1) STORED` | ACCESS EXCLUSIVE | Yes | Yes |
| `ADD COLUMN x int GENERATED ALWAYS AS (n + 1) VIRTUAL` (18+) | ACCESS EXCLUSIVE | No | No |
| `ADD COLUMN x positive` (a domain with a CHECK) | ACCESS EXCLUSIVE | Yes | Yes |
| `ADD COLUMN x int REFERENCES parent` | ACCESS EXCLUSIVE; parent: SHARE ROW EXCLUSIVE | No | No |
| `DROP COLUMN` | ACCESS EXCLUSIVE | No | No |
| `ALTER COLUMN v TYPE varchar(20)` (was varchar(10)) | ACCESS EXCLUSIVE | No | No |
| `ALTER COLUMN v TYPE text` (was varchar(10)) | ACCESS EXCLUSIVE | No | No |
| `ALTER COLUMN v TYPE varchar(5)` (was varchar(10)) | ACCESS EXCLUSIVE | Yes | Yes |
| `ALTER COLUMN n TYPE bigint` (was int) | ACCESS EXCLUSIVE | Yes | Yes |
| `ALTER COLUMN SET DEFAULT` or `DROP DEFAULT` | ACCESS EXCLUSIVE | No | No |
| `ALTER COLUMN SET NOT NULL` | ACCESS EXCLUSIVE | No | Yes |
| `ALTER COLUMN SET NOT NULL`, with a valid `CHECK (col IS NOT NULL)` | ACCESS EXCLUSIVE | No | No |
| `ALTER COLUMN DROP NOT NULL` | ACCESS EXCLUSIVE | No | No |
| `ADD CHECK (...)` | ACCESS EXCLUSIVE | No | Yes |
| `ADD CHECK (...) NOT VALID` | ACCESS EXCLUSIVE | No | No |
| `VALIDATE CONSTRAINT` (a check) | SHARE UPDATE EXCLUSIVE | No | Yes |
| `ADD CONSTRAINT nn NOT NULL col` (18+) | ACCESS EXCLUSIVE | No | Yes |
| `ADD CONSTRAINT nn NOT NULL col NOT VALID` (18+) | ACCESS EXCLUSIVE | No | No |
| `VALIDATE CONSTRAINT` (a not-null, 18+) | SHARE UPDATE EXCLUSIVE | No | Yes |
| `ADD FOREIGN KEY (...) REFERENCES parent` | SHARE ROW EXCLUSIVE on both tables | No | Yes, both tables |
| `ADD FOREIGN KEY ... NOT VALID` | SHARE ROW EXCLUSIVE on both tables | No | No |
| `VALIDATE CONSTRAINT` (a foreign key) | SHARE UPDATE EXCLUSIVE; parent: ROW SHARE | No | Yes, both tables |
| `ADD UNIQUE (col)` | ACCESS EXCLUSIVE | No | Yes |
| `ADD PRIMARY KEY (col)` | ACCESS EXCLUSIVE | No | Yes |
| `ADD CONSTRAINT u UNIQUE USING INDEX idx` | ACCESS EXCLUSIVE | No | No |
| `ADD CONSTRAINT k PRIMARY KEY USING INDEX idx`, column already NOT NULL | ACCESS EXCLUSIVE | No | No |
| `ADD CONSTRAINT k PRIMARY KEY USING INDEX idx`, column nullable | ACCESS EXCLUSIVE | No | Yes |
| `DROP CONSTRAINT` (a check) | ACCESS EXCLUSIVE | No | No |
| `DROP CONSTRAINT` (a foreign key) | ACCESS EXCLUSIVE on both tables | No | No |
| `RENAME TO`, `RENAME COLUMN` | ACCESS EXCLUSIVE | No | No |
| `ALTER COLUMN SET STATISTICS` | SHARE UPDATE EXCLUSIVE | No | No |
| `SET (fillfactor = 70)` | SHARE UPDATE EXCLUSIVE | No | No |
| `SET (autovacuum_vacuum_scale_factor = 0.1)` | SHARE UPDATE EXCLUSIVE | No | No |
| `CLUSTER ON idx` | SHARE UPDATE EXCLUSIVE | No | No |
| `DISABLE TRIGGER` or `ENABLE TRIGGER` | SHARE ROW EXCLUSIVE | No | No |
| `ENABLE ROW LEVEL SECURITY` | ACCESS EXCLUSIVE | No | No |
| `REPLICA IDENTITY FULL` | ACCESS EXCLUSIVE | No | No |
| `OWNER TO` | ACCESS EXCLUSIVE | No | No |
| `ALTER COLUMN SET STORAGE` | ACCESS EXCLUSIVE | No | No |
| `ALTER COLUMN SET EXPRESSION AS (...)` (17+, stored column) | ACCESS EXCLUSIVE | Yes | Yes |
| `ALTER COLUMN DROP EXPRESSION` | ACCESS EXCLUSIVE | No | No |
| `SET UNLOGGED` | ACCESS EXCLUSIVE | Yes | Yes |
| `SET TABLESPACE` | ACCESS EXCLUSIVE | Yes, files copied | No |
| `ATTACH PARTITION` | parent: SHARE UPDATE EXCLUSIVE; new partition: ACCESS EXCLUSIVE | No | Yes, the new partition |
| `ATTACH PARTITION`, partition has a CHECK matching its bounds | parent: SHARE UPDATE EXCLUSIVE; new partition: ACCESS EXCLUSIVE | No | No |
| `DETACH PARTITION` | ACCESS EXCLUSIVE on parent and partition | No | No |
| `DETACH PARTITION ... CONCURRENTLY` | parent: SHARE UPDATE EXCLUSIVE; partition: ACCESS EXCLUSIVE at the end | Not measured | Not measured |
| `CREATE INDEX` (for comparison) | SHARE | No | Yes |
| `CREATE INDEX CONCURRENTLY` (for comparison) | SHARE UPDATE EXCLUSIVE | Not measured | Not measured |

</div>

A few rows surprise people:

- **A foreign key locks both tables against writes.** `ADD FOREIGN KEY` takes SHARE ROW EXCLUSIVE on the referenced table too, and reads both tables while it holds it. Dropping a foreign key takes ACCESS EXCLUSIVE on both.
- **Volatile defaults rewrite the table.** A constant or `now()` is computed once and stored in the catalog. `clock_timestamp()`, `gen_random_uuid()` and `uuidv7()` are computed per row, so PostgreSQL writes the whole table again, under ACCESS EXCLUSIVE, for the whole time.
- **Shrinking a varchar rewrites the table**, but widening it or changing it to `text` does not.
- **Identity and serial columns rewrite the table**, because each existing row needs its own value.

## Patterns that keep the strong lock short

### Add constraints in two steps

Add the constraint as `NOT VALID`, then validate it in a separate statement:

```sql
ALTER TABLE orders ADD CONSTRAINT orders_customer_fk
  FOREIGN KEY (customer_id) REFERENCES customers NOT VALID;
ALTER TABLE orders VALIDATE CONSTRAINT orders_customer_fk;
```

The first statement still takes its strong lock (SHARE ROW EXCLUSIVE here, ACCESS EXCLUSIVE for a check), but it reads nothing, so it is held only briefly. The second reads every row under SHARE UPDATE EXCLUSIVE, while reads and writes go on. This works for `CHECK` and foreign keys on every version here, and for not-null constraints on 18 and newer.

### SET NOT NULL without the long scan

On PostgreSQL 18 and 19, use a named not-null constraint in two steps:

```sql
ALTER TABLE orders ADD CONSTRAINT orders_total_nn NOT NULL total NOT VALID;
ALTER TABLE orders VALIDATE CONSTRAINT orders_total_nn;
```

On 15 to 17, a valid `CHECK` constraint does the same job, because `SET NOT NULL` skips its scan when a valid check proves there are no NULLs:

```sql
ALTER TABLE orders ADD CONSTRAINT orders_total_chk CHECK (total IS NOT NULL) NOT VALID;
ALTER TABLE orders VALIDATE CONSTRAINT orders_total_chk;
ALTER TABLE orders ALTER COLUMN total SET NOT NULL;   -- no scan
ALTER TABLE orders DROP CONSTRAINT orders_total_chk;
```

### Build the index first for UNIQUE and PRIMARY KEY

`ADD UNIQUE` and `ADD PRIMARY KEY` build an index while holding ACCESS EXCLUSIVE. Build it concurrently instead, then attach it:

```sql
CREATE UNIQUE INDEX CONCURRENTLY orders_ref_uq ON orders (ref);
ALTER TABLE orders ADD CONSTRAINT orders_ref_key UNIQUE USING INDEX orders_ref_uq;
```

For a primary key, make the column `NOT NULL` first, with the pattern above. Otherwise the `ADD PRIMARY KEY ... USING INDEX` step reads the whole table to check for NULLs.

### Add the column first, fill it later

For a volatile default, add the column with no default, fill existing rows in batches, then set the default for new rows:

```sql
ALTER TABLE orders ADD COLUMN public_id uuid;
-- fill existing rows in batches of a few thousand
UPDATE orders SET public_id = gen_random_uuid()
WHERE id IN (SELECT id FROM orders WHERE public_id IS NULL LIMIT 5000);
ALTER TABLE orders ALTER COLUMN public_id SET DEFAULT gen_random_uuid();
```

Each step takes its lock briefly. The batches take only row locks.

### Attach partitions with a matching CHECK

`ATTACH PARTITION` scans the new partition to prove its rows fit the bounds, while holding ACCESS EXCLUSIVE on it. Add a `CHECK` that matches the bounds first, using the two-step pattern, and the attach skips the scan. You can drop the check afterwards.

### Always set lock_timeout

Every pattern above still takes a strong lock for a moment, and that moment can still queue behind an open transaction. Run every migration with a `lock_timeout` and retry on timeout.

## What changed between 15 and 19

None of the locks in the table changed. What changed is the set of statements:

- **17** added `ALTER COLUMN ... SET EXPRESSION`. On a stored column it rewrites the table.
- **18** added virtual generated columns, which never rewrite the table, and made them the default: `GENERATED ALWAYS AS (expr)` with no keyword is virtual on 18 and 19, and a syntax error on 15 to 17.
- **18** also added not-null constraints that can be `NOT VALID`, and `uuidv7()`, which is volatile like `gen_random_uuid()`.

## Limits of this table

The test table is small. Lock modes and whether a rewrite happens do not depend on table size, but how long the lock is held does. Triggers, rules, more foreign keys pointing at the table, or a default partition can add locks on other tables. I measured only the statements listed here. For anything else, the `pg_locks` query above takes a minute on a copy of your database.

## Where these numbers come from

I build [NexQL](https://nexql.astrx.dev), a set of PostgreSQL tools. NexQL Desktop has a lock forecast that shows the lock, the rewrite and the full read of a statement before you run it. Its rules come from a [test that runs statements like these against PostgreSQL 15 to 19](https://github.com/NexQL-OSS/desktop/blob/main/crates/nexql-planner/tests/lock_forecast.rs), which is open source, and I measured this table again with the same method for this post. You don't need it for anything in this post: psql and `pg_locks` are enough.
