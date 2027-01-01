---
title: "How I benchmarked six PostgreSQL GUI clients on a million rows, and the traps on the way"
description: Query time is not what you wait for in a GUI. How to measure time to screen, memory and CPU for PostgreSQL clients fairly, with the harness, the raw data and the places my own tool lost.
date: 2027-01-01
author: Richie Varghese
tags:
  - postgresql
  - benchmarks
  - performance
  - tools
draft: false
---

`EXPLAIN ANALYZE` can tell you that a query returned 100,000 rows in a few hundred milliseconds. It can't tell you how long you will stare at a spinner before those rows are on your screen. That part belongs to the client, and in my tests it ranged from half a second to 48 seconds for the same query on the same server.

I build one of the clients, [NexQL Desktop](https://github.com/NexQL-OSS/desktop), so I have every reason to measure in its favour. This post is about the method, because most of the work went into not fooling myself. The harness, the raw data and the commands to rerun it are open source, and the results include the rows where NexQL does not lead.

## What I compared

Six free clients on Linux, in December 2026:

- pgAdmin 4 9.20
- DBeaver CE 26.3.1
- Beekeeper Studio CE 6.3.5
- DbGate CE 7.4.0
- Antares SQL 1.0.0
- NexQL Desktop 0.3.0

One machine: a laptop with a Core i5-9300H and 16 GB of RAM, PostgreSQL 17 on localhost. One table, `public.wide`, with a million rows and 20 columns of mixed types: integers, numerics, text, timestamps, dates, booleans, `jsonb`, `uuid` and a `text[]`. Wide enough that a grid has real work to do per row.

## What "done" means

This was the first decision and the one that changes the numbers most. A query is done for the server when the last row is sent. It is done for you when the rows are drawn.

So the harness measures time to screen. It captures the app's window every 250 ms, shrinks the capture to 480×270 in grey and hashes it. The result counts as shown at the first of four identical frames in a row, one second of no change. Blank frames before the first paint are skipped. A run counts only if the result is actually on screen.

The clock starts after the setup, not before it. For each run the harness puts the SQL in the editor, waits for the window to settle and for the app to sit below 5% of one core for a second, resets the server statistics, then starts the clock and sends exactly one click or key press. Typing, connecting and opening a tab are outside the measured window.

The same idea gives startup time. "First window" is when the first top-level window appears. "Ready to use" is when the screen stops changing. Those are different numbers: one app drew its first window in 0.28 s and was ready 1.25 s later.

## Trap 1: default row limits

Most GUI clients don't fetch everything you ask for. Out of the box:

| Client | Default |
|---|---|
| DBeaver | 200 rows per fetch and per result segment |
| pgAdmin | 1,000 rows per page |
| Beekeeper Studio | 50,000 rows at most |
| Antares | 100,000 rows at most |
| DbGate, NexQL | no limit |

If you time `SELECT * FROM wide` with those defaults, DBeaver wins easily: 2.48 s, because it received 200 rows. That is a real and sensible default, but it is not the same work as showing a million rows.

So the harness runs two ways. One column keeps each app's shipped settings and records how many rows the server actually sent. The main test lifts every limit and climbs a ladder: `LIMIT 10000`, then 50,000, 100,000, 250,000, 500,000 and 1,000,000, stopping at the first size an app can't handle. Keep this in mind when you read the results. With their defaults, DBeaver and pgAdmin feel faster in daily use than the ladder suggests.

## Trap 2: check the rows on the server

A grid that looks full may hold fewer rows than you think. Before each query the harness resets `pg_stat_statements`, and afterwards it counts the rows the server sent, including rows fetched through a cursor. It also matches the running query in `pg_stat_activity`. If the rows didn't leave the server, the run doesn't count.

The server also polices startup. After each app settles, the harness counts its backends in `pg_stat_activity`. It must be zero. Some clients connect and load the schema at launch, and others don't, and that changes both startup time and idle memory. An app that connected at startup failed the run.

For the same reason I didn't compare connect time. The work differs too much: some clients run many catalog queries when they connect, and NexQL runs none, so a connect race would compare different jobs.

## Trap 3: memory is more than one process

Electron apps and the JVM spread across many processes that share pages. Add up RSS and you count the shared pages several times. Look at one process and you miss the renderer or the forked helper that holds the result.

The harness sums PSS (proportional set size, from `/proc/<pid>/smaps_rollup`) over the whole process tree. That tree includes children and every process in the app's session, because some launchers hand the work to another process, as DBeaver's does when it starts Java. Idle memory is the median of 30 one-second samples taken 5 s after the app settles. CPU is the sum of user and system time over the same window, as a percentage of one core.

## Trap 4: a failing app can take the machine with it

A client that tries to hold a million rows in memory can push a laptop into swap, and then every number after it is wrong. Each app runs in its own `systemd-run --user --scope` with `MemoryMax=6G` and `MemorySwapMax=0`. A watchdog reads the scope's `memory.events` every 20 ms, so an out-of-memory kill is recorded before the scope disappears. Before each run the harness checks that 8 GB is free.

A step of the ladder fails if the app crashes, hits the memory limit, takes more than 120 s, or stops responding for more than 5 s. "Most rows shown" is the largest size that passed in most runs.

## Trap 5: your own desktop leaks in

Saved tabs, caches from last week and a first-run wizard can all change startup time. So:

- Each app runs in its own headless `gamescope` display at 1920×1080. The harness refuses to launch an app unless its display is the nested one, so nothing can land on my real desktop.
- Each run gets a fresh `HOME` and fresh XDG config, data, cache and state folders. My real settings are never read.
- There are two modes. "First" is a fresh profile, first-run dialogs included. "Warm" reuses the profile from the previous run, with first-run screens already clicked through, which is what you see on an ordinary morning. The published numbers are warm.
- Versions are pinned with SHA-256 in a lock file, and the harness downloads and checks them itself.

Some compromises were unavoidable. The page cache isn't dropped between runs, because that needs root. Electron apps run with `--no-sandbox`, because an extracted AppImage has no setuid helper. DbGate and Antares ship a licence prompt in their AppImage wrapper, which the harness accepts so the app itself can start.

## Results

Medians of 5 warm starts and of 3 runs with large results. Bold is the best in the row.

| | NexQL | pgAdmin 4 | DBeaver | Beekeeper | DbGate | Antares |
|---|---:|---:|---:|---:|---:|---:|
| Ready to use | **0.53 s** | 5.16 s | 6.07 s | 3.47 s | 1.53 s | 1.77 s |
| First window | **0.28 s** | 0.33 s | 3.32 s | 2.47 s | **0.28 s** | 0.77 s |
| Idle memory | **175 MB** | 609 MB | 624 MB | 878 MB | 396 MB | 445 MB |
| 100,000 rows: time to show | **0.56 s** | 16.4 s | 48.4 s | 9.12 s | 2.20 s | 2.89 s |
| 100,000 rows: peak memory | **214 MB** | 2,663 MB | 1,086 MB | 1,863 MB | 737 MB | 916 MB |
| 1,000,000 rows: time to show | **3.90 s** | not reached | not reached | not reached | 12.9 s | 27.5 s |
| Most rows shown | **1,000,000** | 250,000 | 250,000 | 500,000 | **1,000,000** | **1,000,000** |
| 30 queries in a row: CPU time | **0.84 s** | 14.3 s | 33.3 s | 6.65 s | 8.91 s | 12.8 s |
| 30 queries in a row: total time | 6.84 s | 19.0 s | 25.6 s | **5.19 s** | 12.1 s | 11.7 s |

NexQL was measured on 24 December, the others on 21 and 22 December, on the same machine.

## Where my tool doesn't lead, and what to distrust

- **Beekeeper Studio ran 30 queries in a row sooner**, 5.19 s against 6.84 s, though it used more CPU doing it. The total time includes the harness's own clicking, so CPU time is the fairer column there.
- **DbGate draws its first window as fast**, 0.28 s for both.
- **NexQL keeps part of a large result in encrypted files on disk**, about 490 pages at a million rows. That is part of why its memory stays low, and it means it does disk work the others don't.
- **DBeaver measures every cell to size its columns**, which is what freezes it at large results. A different setting might help it, and I used the shipped one.
- **Antares draws an empty grid while Page Down is held**, so its scrolling CPU understates the work.
- **A background app used about 7% of one CPU** during the large-result runs.
- **One machine, Linux only, one person.** The person also makes one of the tools. Treat this as a method you can rerun, not a verdict.

## Rerun it

The harness is Python with no third-party packages. It needs Linux, `gamescope`, `xdotool`, `maim`, ImageMagick, `podman`, systemd and a few archive tools, all listed in its README:

```bash
git clone https://github.com/NexQL-OSS/desktop && cd desktop
python3 bench/fetch_apps.py              # pinned versions, SHA-256 checked
python3 bench/bench.py pg seed           # PostgreSQL 17 in podman, a million rows
python3 bench/bench.py run               # startup and idle
python3 bench/bench.py stress --runs 3   # row ladder, scrolling, 30 queries
```

The per-run data, charts and every caveat are on the [benchmark page](https://github.com/NexQL-OSS/desktop/blob/main/bench/public/README.md). If you run it on other hardware, or think a client is set up unfairly, I'd like to hear about it in an [issue](https://github.com/NexQL-OSS/desktop/issues). The settings for each client, with a link to where its default comes from, are in `bench/tools.py`.

## The short version

If you benchmark GUI database tools, measure time to screen and not query time, write down each tool's default row limit, confirm the rows on the server, count memory across the whole process tree, and cap memory so one failure can't spoil the next run. Those five things moved my numbers more than any change in the apps did.
