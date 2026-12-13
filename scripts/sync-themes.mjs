#!/usr/bin/env node
/**
 * Refreshes the /themes section from a NexQL-OSS/vsc-themes checkout (default ../vsc-themes,
 * or THEMES_REPO=path). Run after a theme release; commit the result — Vercel builds use the
 * committed copy and never need the themes repo.
 *
 *   - public/themes/*.json + manifest.json   served at /themes/<file>.json (CORS * in vercel.json;
 *                                              other tools fetch these, so keep the URLs)
 *   - src/sites/themes/data/generated/themes.json   one parseThemeSummary() result per theme,
 *                                              read by the /themes pages at build time
 *
 * Uses the themes repo's own DIRECTIONS and parseThemeSummary, so the parsing rules stay there.
 * Fails if the theme count differs between DIRECTIONS, package.json and themes/.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SITE = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO = resolve(process.env.THEMES_REPO ?? join(SITE, "../vsc-themes"));
if (!existsSync(join(REPO, "src/directions/index.mjs"))) {
  console.error(`No vsc-themes checkout at ${REPO}. Clone NexQL-OSS/vsc-themes next to this repo or set THEMES_REPO.`);
  process.exit(1);
}
const { DIRECTIONS } = await import(pathToFileURL(join(REPO, "src/directions/index.mjs")).href);
const { parseThemeSummary } = await import(pathToFileURL(join(REPO, "src/site/parse-theme-summary.mjs")).href);

const THEMES_DIR = join(REPO, "themes");
const PUBLIC_THEMES = join(SITE, "public/themes");
const GENERATED = join(SITE, "src/sites/themes/data/generated");

const manifest = DIRECTIONS.map((spec) => ({ label: spec.label, filename: spec.filename, uiTheme: spec.uiTheme }));
const pkg = JSON.parse(readFileSync(join(REPO, "package.json"), "utf8"));
const onDisk = readdirSync(THEMES_DIR).filter((f) => f.endsWith("-color-theme.json"));
const counts = { DIRECTIONS: manifest.length, "package.json contributes.themes": (pkg.contributes?.themes ?? []).length, "themes/*-color-theme.json": onDisk.length };
if (new Set(Object.values(counts)).size !== 1) {
  throw new Error(`theme count drift: ${JSON.stringify(counts)}. Run "npm run compile" in vsc-themes first.`);
}

const summaries = DIRECTIONS.map((spec) => parseThemeSummary(JSON.parse(readFileSync(join(THEMES_DIR, spec.filename), "utf8")), spec));
if (new Set(summaries.map((t) => t.id)).size !== summaries.length) throw new Error("duplicate theme ids from parseThemeSummary");
const noFamily = summaries.filter((t) => t.family === "NexQL").map((t) => t.id);
if (noFamily.length) throw new Error(`themes without a family: ${noFamily.join(", ")} (update familyFromId in vsc-themes)`);

rmSync(PUBLIC_THEMES, { recursive: true, force: true });
mkdirSync(PUBLIC_THEMES, { recursive: true });
for (const f of onDisk) cpSync(join(THEMES_DIR, f), join(PUBLIC_THEMES, f));
writeFileSync(join(PUBLIC_THEMES, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
mkdirSync(GENERATED, { recursive: true });
writeFileSync(join(GENERATED, "themes.json"), `${JSON.stringify(summaries)}\n`);
console.log(`themes: ${manifest.length} themes from ${REPO} → public/themes/, src/sites/themes/data/generated/themes.json`);
