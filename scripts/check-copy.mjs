/**
 * Fails if text we removed for being wrong comes back, in the source or in the built site.
 *
 *   npm run build && npm run check:copy
 *
 * Add a phrase here when a claim is corrected. Remove one only when the product does what it says.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const DIRS = ["src", "design", "public", "dist"];
const TEXT = /\.(astro|html|js|mjs|ts|css|json|md|xml|txt|svg)$/;

const REMOVED = [
  // Cloud sync
  /(?<!not )end-to-end[ -]encrypt/i,
  /e2e[ -]encrypt/i,
  /ciphertext only/i,
  /zero-knowledge/i,
  /encrypted (cloud )?sync/i,
  // Desktop: privacy and what the assistant may do
  /rows (are )?never sent/i,
  /no row data to models/i,
  /never go into a prompt/i,
  /keys from env only/i,
  /environment variables and never written to disk/i,
  /scrubbed prompt only/i,
  /the question, not the rows/i,
  /your data stays (put|on your machine)/i,
  /nothing executes until you approve/i,
  /proposes runs only after you approve/i,
  /every connection (opens|in READ)/i,
  /opens every connection/i,
  /updates are signed/i,
  // Pricing: Schema Diff, ERD and Plan Studio are on Free
  /unlimited schema diff/i,
  /schema diff, unlimited saved queries/i,
  // Desktop ships GPL-3.0-only
  /public beta\. apache-2\.0/i,
  /© NexQL · Apache-2\.0/i,
  /'NexQL Desktop', 'Apache-2\.0/i,
  // Theme colours
  /tables and columns each get/i,
  /eight (distinct|token)/i,
];

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* files(path);
    else if (TEXT.test(name)) yield path;
  }
}

if (!existsSync(join(ROOT, "dist"))) {
  console.error("dist/ is missing. Run `npm run build` first.");
  process.exit(1);
}

let checked = 0;
const found = [];
for (const dir of DIRS) {
  for (const path of files(join(ROOT, dir))) {
    checked++;
    // Built pages can split a sentence with tags or entities, so search the plain text too.
    const raw = readFileSync(path, "utf8");
    const plain = raw.replace(/<[^>]*>/g, "").replace(/&#39;|&#x27;/g, "'").replace(/\s+/g, " ");
    for (const phrase of REMOVED) {
      const hit = raw.match(phrase) ?? plain.match(phrase);
      if (hit) found.push(`${relative(ROOT, path)}: "${hit[0]}"`);
    }
  }
}

if (found.length > 0) {
  console.error(`Removed claims found in ${found.length} place(s):\n  ${found.join("\n  ")}`);
  process.exit(1);
}
console.log(`Checked ${checked} files: no removed claims.`);
