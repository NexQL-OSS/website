#!/usr/bin/env node
/**
 * Refreshes the comparison on /desktop and /desktop/compare from a NexQL-OSS/desktop checkout
 * (default ../desktop, or DESKTOP_REPO=path). Run after the benchmark or the feature list there
 * changes; commit the result: Vercel builds use the committed copy.
 *
 *   bench/public/data/*.csv + bench/features.json -> src/sites/desktop/data/compare.json
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO = resolve(process.env.DESKTOP_REPO ?? join(SITE, "../desktop"));
const DATA = join(REPO, "bench/public/data");
if (!existsSync(DATA)) {
  console.error(`No desktop checkout at ${REPO}. Clone NexQL-OSS/desktop next to this repo or set DESKTOP_REPO.`);
  process.exit(1);
}

const TOOLS = [
  ["nexql", "NexQL", "https://nexql.astrx.dev/desktop"],
  ["pgadmin4", "pgAdmin 4", "https://www.pgadmin.org"],
  ["dbeaver", "DBeaver CE", "https://dbeaver.io"],
  ["beekeeper", "Beekeeper CE", "https://www.beekeeperstudio.io"],
  ["dbgate", "DbGate CE", "https://dbgate.org"],
  ["antares", "Antares SQL", "https://antares-sql.app"],
];

/** Small CSV reader: quoted fields, no line breaks inside a field. */
function csv(name) {
  const lines = readFileSync(join(DATA, `${name}.csv`), "utf8").trim().split(/\r?\n/);
  const cells = (line) =>
    [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map((m) => m[1].replace(/^"|"$/g, "").replaceAll('""', '"'));
  const head = cells(lines[0]);
  return lines.slice(1).map((line) => {
    const values = cells(line);
    return Object.fromEntries(head.map((key, i) => [key, values[i] ?? ""]));
  });
}

const startup = csv("startup");
const ladder = csv("ladder");
const scenarios = csv("scenarios");
const maxLoad = csv("max_load");
const num = (value) => (value === undefined || value === "" ? null : Number(value));
const per = (rows, match, field, scale = 1) =>
  TOOLS.map(([key]) => {
    const value = num(rows.find((row) => row.key === key && match(row))?.[field]);
    return value === null ? null : Math.round(value * scale * 1000) / 1000;
  });
const any = () => true;
const rows = (n) => (row) => row.n === String(n);
const scene = (name) => (row) => row.scenario === name;

const metrics = {
  ready: per(startup, any, "ready_ms", 0.001),
  window: per(startup, any, "first_window_ms", 0.001),
  idleMemory: per(startup, any, "idle_pss_mb"),
  idleCpu: per(startup, any, "idle_cpu_pct"),
  size: per(startup, any, "install_mb"),
  time100k: per(ladder, rows(100000), "time_s"),
  memory100k: per(ladder, rows(100000), "peak_mb"),
  time1m: per(ladder, rows(1000000), "time_s"),
  memory1m: per(ladder, rows(1000000), "peak_mb"),
  maxRows: per(maxLoad, any, "max_rows"),
  scrollCpu: per(scenarios, scene("scroll"), "cpu_s"),
  burstCpu: per(scenarios, scene("burst"), "cpu_s"),
  burstTime: per(scenarios, scene("burst"), "time_s"),
};

const source = JSON.parse(readFileSync(join(REPO, "bench/features.json"), "utf8"));
const has = (value) => value === "yes" || value === "partial";
const features = source.features.map((feature) => {
  const values = TOOLS.map(([key]) => feature.tools[key]?.value ?? "unknown");
  return {
    id: feature.id,
    name: feature.name,
    category: feature.category,
    values,
    // NexQL lacks it and another free edition has it.
    gap: !has(values[0]) && values.slice(1).some(has),
  };
});

const missing = Object.entries(metrics).filter(([, values]) => values[0] === null);
if (missing.length > 0) throw new Error(`no NexQL value for ${missing.map(([name]) => name).join(", ")}`);

const out = {
  tools: TOOLS.map(([key, name, url]) => ({ key, name, url, version: startup.find((row) => row.key === key).version })),
  metrics,
  features,
};
writeFileSync(join(SITE, "src/sites/desktop/data/compare.json"), `${JSON.stringify(out, null, 2)}\n`);
console.log(`compare.json: ${features.length} features, ${features.filter((f) => f.gap).length} that NexQL lacks, NexQL ${out.tools[0].version}`);
