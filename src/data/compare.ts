/**
 * NexQL next to the tools people switch from: pgAdmin, DBeaver and Microsoft's PostgreSQL extension for VS Code.
 * Read by /compare and /compare/<slug>.
 *
 * Rules for this file (the site's "keep it honest" stance):
 *  - NexQL cells come from the repos, not from marketing copy: core and pro for the extension
 *    (src/services/featureGates.ts, package.json, README "Core, Pro" matrix), the desktop repo's
 *    bench/FEATURES.md and CHANGELOG for Desktop.
 *  - Every other cell comes from that tool's own site or documentation, listed in `sources`.
 *    "unknown" means its documentation does not say, not that it lacks the feature.
 *  - Keep the places where the other tool is better, and NexQL's limits, as they are.
 *  - Re-check everything when `CHECKED` changes. Desktop's numbers come from compare.json, not from here.
 */
import { VERSION } from "./site";
import desk from "../sites/desktop/data/compare.json";

export const CHECKED = "26 December 2026";
export const CHECKED_ISO = "2026-12-26";
export const DESKTOP_VERSION = desk.tools[0].version;
export const MCP_VERSION = "0.8.0";

export type Mark = "yes" | "partial" | "paid" | "no" | "unknown";
/** A cell: a mark, or a mark with a short note shown under it. */
export type Cell = Mark | [Mark, string];
export interface Row {
  label: string;
  cells: Cell[];
}
export interface Group {
  title: string;
  rows: Row[];
}
export interface Fact {
  label: string;
  cells: string[];
}
export interface Source {
  label: string;
  href: string;
}
export interface Comparison {
  slug: string;
  /** The other tool's name as people search for it. */
  rival: string;
  /** Short name for table headers. */
  rivalShort: string;
  title: string;
  description: string;
  /** One line for the /compare index. */
  teaser: string;
  h1: string;
  h1em: string;
  intro: string;
  /** Column headers, NexQL first. */
  columns: string[];
  facts: Fact[];
  /** Pick the other tool when… */
  pickThem: string[];
  /** Pick NexQL when… */
  pickUs: string[];
  groups: Group[];
  /** Where the other tool is better. */
  better: string[];
  /** NexQL's limits that matter for this comparison. */
  limits: string[];
  /** How to move over, if there is a way. */
  switching?: string[];
  /** Show Desktop's measured numbers against this key in compare.json. */
  benchKey?: string;
  sources: Source[];
}

const VSC = "NexQL for VS Code";
const DESK = "NexQL Desktop";

/** The same facts about NexQL on every page. */
const NEXQL_FACTS = {
  vscPrice: "Free. Sponsor $2 a month and Team $9 a month add larger AI allowances, cloud sync and team sharing",
  deskPrice: "Free during the public beta",
  vscLicence: "MIT core. The Marketplace build adds closed-source Pro features on top",
  deskLicence: "GPL-3.0-only as shipped. Its own code is Apache-2.0 or GPL-3.0, but it builds on the GPL-3.0-only NexQL MCP crates",
  vscRuns: "VS Code extension, also on Open VSX for Cursor and other editors",
  deskRuns: "Native app written in Rust, for Linux, macOS and Windows. Beta builds are not signed yet",
  vscVersion: `${VERSION}`,
  deskVersion: `${DESKTOP_VERSION} beta`,
  vscAi: "NexQL Free AI, a hosted model, by default. Or your own key (OpenAI, Anthropic, Gemini, GitHub Copilot and more), or a local model (Ollama, LM Studio)",
  deskAi: "Your choice: local (Ollama, LM Studio, a built-in offline advisor), cloud with your own key, or an agent CLI you already use",
  vscMcp: `Sets up NexQL MCP ${MCP_VERSION} for Copilot, Cursor and Claude`,
  deskMcp: "AI apps can attach to its open connections, read-only, after you approve each one",
};

/** Limits of NexQL that hold on every page. Keep these whole. */
const VSC_LIMITS = [
  "Read-only mode in NexQL for VS Code is opt-in. A new connection can write until you switch it to read-only.",
  "The assistant in NexQL for VS Code uses NexQL Free AI by default, a hosted model reached through NexQL’s server, so your question and the schema it needs leave your machine. You can switch to a local model or your own key.",
  "NexQL for VS Code sends anonymous usage events by default (never SQL, names or credentials). You can turn them off in the settings.",
  "The free tier of the Marketplace build allows five notebooks per connection. The MIT core you can build yourself has no AI chat, dashboard, backup and restore, schema designer or Plan Studio.",
];
const DESK_LIMITS = [
  `NexQL Desktop is a public beta (${DESKTOP_VERSION}). Its macOS and Windows builds are not signed yet, so both warn you on first start.`,
];
const NO_GAPS = "NexQL has no PL/pgSQL debugger, no visual query builder, no PostGIS map viewer and no web or server mode.";

export const COMPARISONS: Comparison[] = [
  {
    slug: "pgadmin",
    rival: "pgAdmin",
    rivalShort: "pgAdmin 4",
    title: "NexQL vs pgAdmin: an honest comparison",
    description:
      "NexQL for VS Code and NexQL Desktop next to pgAdmin 4: price, AI, safety, features and measured speed, with the places where pgAdmin is better.",
    teaser: "The PostgreSQL project’s own admin tool, in a browser tab or a desktop window.",
    h1: "NexQL or pgAdmin?",
    h1em: "Pick by how you work.",
    intro:
      "pgAdmin is the free, open-source administration tool from the PostgreSQL community. NexQL brings Postgres into VS Code, or into a native desktop app. Here is how they differ, including where pgAdmin is the better choice.",
    columns: [VSC, DESK, "pgAdmin 4"],
    facts: [
      { label: "Price", cells: [NEXQL_FACTS.vscPrice, NEXQL_FACTS.deskPrice, "Free, with no paid edition"] },
      { label: "Licence", cells: [NEXQL_FACTS.vscLicence, NEXQL_FACTS.deskLicence, "PostgreSQL Licence (open source)"] },
      { label: "Runs as", cells: [NEXQL_FACTS.vscRuns, NEXQL_FACTS.deskRuns, "Desktop app, or a web server that a whole team can share (also as a Docker image)"] },
      { label: "Latest version", cells: [NEXQL_FACTS.vscVersion, NEXQL_FACTS.deskVersion, "9.20 (10 December 2026)"] },
      { label: "Databases", cells: ["PostgreSQL 15–19 and Postgres-compatible services", "PostgreSQL", "PostgreSQL and EDB Postgres Advanced Server"] },
      { label: "AI models", cells: [NEXQL_FACTS.vscAi, NEXQL_FACTS.deskAi, "Off until you set up a provider: Anthropic, OpenAI or compatible, Ollama, Docker Model Runner"] },
      { label: "MCP server for AI apps", cells: [NEXQL_FACTS.vscMcp, NEXQL_FACTS.deskMcp, "None in its documentation"] },
    ],
    pickThem: [
      "You want one free tool with no paid tier, maintained by the PostgreSQL community.",
      "A team should share one install in the browser.",
      "You debug PL/pgSQL, look at PostGIS data on a map, or schedule pgAgent jobs.",
    ],
    pickUs: [
      "You write SQL next to your code and want it in VS Code, as notebooks you can commit.",
      "You want a fast native window that opens new connections read-only (NexQL Desktop).",
      "You want an assistant that asks before it changes anything, and an MCP server for your AI apps.",
    ],
    groups: [
      {
        title: "Editor and queries",
        rows: [
          { label: "SQL editor with schema-aware completion", cells: ["yes", "yes", "yes"] },
          { label: "SQL notebooks (cells saved as .pgsql)", cells: [["yes", "5 per connection on Free"], "yes", "no"] },
          { label: "Graphical EXPLAIN", cells: ["yes", "yes", "yes"] },
          { label: "Query history", cells: ["yes", ["yes", "encrypted"], "yes"] },
          { label: "psql terminal", cells: ["yes", "yes", "yes"] },
          { label: "PL/pgSQL debugger", cells: ["no", "no", "yes"] },
        ],
      },
      {
        title: "Data",
        rows: [
          { label: "Edit data in the result grid", cells: [["yes", "explicit commit"], ["yes", "SQL preview, then commit"], "yes"] },
          { label: "Export results", cells: [["yes", "CSV, JSON, Excel"], ["yes", "CSV, JSON, Excel, SQL and more"], ["yes", "CSV, text, JSON, XML"]] },
          { label: "Import from files", cells: ["yes", "yes", "yes"] },
          { label: "Backup and restore (pg_dump, pg_restore)", cells: ["yes", "yes", "yes"] },
          { label: "Charts from results", cells: ["yes", "yes", "yes"] },
          { label: "Compare table data", cells: ["no", "yes", "no"] },
          { label: "PostGIS geometry viewer", cells: ["no", "no", "yes"] },
        ],
      },
      {
        title: "Schema and server",
        rows: [
          { label: "ER diagram", cells: [["yes", "view and design"], "yes", ["yes", "view and design"]] },
          { label: "Schema diff", cells: ["yes", "yes", "yes"] },
          { label: "Roles and permissions", cells: ["yes", ["yes", "no grant wizard"], ["yes", "with a grant wizard"]] },
          { label: "Live dashboard and sessions", cells: ["yes", "yes", "yes"] },
          { label: "Job scheduling", cells: [["yes", "pg_cron"], "yes", ["yes", "pgAgent"]] },
        ],
      },
      {
        title: "Safety and AI",
        rows: [
          { label: "Read-only connections", cells: [["yes", "opt-in per connection"], ["yes", "new connections open read-only"], ["unknown", "not in its docs"]] },
          { label: "Production connections look different", cells: [["yes", "tinted, with a risk check"], ["yes", "a read-only ceiling per profile"], ["partial", "server colours on panels"]] },
          { label: "AI chat that knows your schema", cells: [["yes", "hosted model by default"], ["yes", "your model"], ["yes", "off until set up"]] },
          { label: "AI waits for you before changes", cells: ["yes", "yes", ["partial", "runs read-only queries without asking"]] },
          { label: "MCP server for AI apps", cells: ["yes", "yes", "unknown"] },
        ],
      },
      {
        title: "Platform",
        rows: [
          { label: "Web or server mode for a team", cells: ["no", "no", "yes"] },
          { label: "Fully open source", cells: [["partial", "MIT core, Pro closed"], "yes", "yes"] },
        ],
      },
    ],
    better: [
      "pgAdmin is free in full and open source, with no paid tier and nothing held back.",
      "It runs as a web server, so a team can share one install. NexQL runs on each person’s own machine.",
      "It has a PL/pgSQL debugger, a PostGIS geometry viewer, pgAgent jobs and a grant wizard.",
      "Its AI features send nothing until you set up a provider. NexQL for VS Code starts with a hosted model.",
    ],
    limits: [...VSC_LIMITS, ...DESK_LIMITS, NO_GAPS],
    switching: [
      "NexQL Desktop imports pgAdmin’s servers.json (Tools › Import/Export Servers in pgAdmin). Passwords are not copied; you type each one once.",
      "Profiles go into ~/.config/nexql/config.toml, which NexQL for VS Code and NexQL MCP can read too.",
    ],
    benchKey: "pgadmin4",
    sources: [
      { label: "pgAdmin news and release notes", href: "https://www.pgadmin.org/news/" },
      { label: "pgAdmin AI reports and assistant", href: "https://www.pgadmin.org/docs/pgadmin4/development/ai_tools.html" },
      { label: "pgAdmin Query Tool", href: "https://www.pgadmin.org/docs/pgadmin4/latest/query_tool.html" },
      { label: "NexQL Desktop feature matrix, with a source for each cell", href: "https://github.com/NexQL-OSS/desktop/blob/main/bench/FEATURES.md" },
    ],
  },
  {
    slug: "dbeaver",
    rival: "DBeaver",
    rivalShort: "DBeaver CE",
    title: "NexQL vs DBeaver: an honest comparison",
    description:
      "NexQL for VS Code and NexQL Desktop next to DBeaver Community and its paid editions: price, AI, safety, features and measured speed, with the places where DBeaver is better.",
    teaser: "The universal database client: one Java app for over a hundred databases.",
    h1: "NexQL or DBeaver?",
    h1em: "Postgres only, or everything.",
    intro:
      "DBeaver works with almost any database, in a free Community edition and paid PRO editions. NexQL works only with PostgreSQL, in VS Code or a native desktop app. Here is how they differ, including where DBeaver is the better choice.",
    columns: [VSC, DESK, "DBeaver Community"],
    facts: [
      {
        label: "Price",
        cells: [
          NEXQL_FACTS.vscPrice,
          NEXQL_FACTS.deskPrice,
          "Community is free. PRO editions per user: Lite $12 a month or $113 a year, Enterprise $26 a month or $255 a year, Ultimate $510 a year",
        ],
      },
      { label: "Licence", cells: [NEXQL_FACTS.vscLicence, NEXQL_FACTS.deskLicence, "Apache-2.0 (Community). PRO editions are commercial"] },
      { label: "Runs as", cells: [NEXQL_FACTS.vscRuns, NEXQL_FACTS.deskRuns, "Java desktop app for Linux, macOS and Windows. A web version, CloudBeaver, is a separate product"] },
      { label: "Latest version", cells: [NEXQL_FACTS.vscVersion, NEXQL_FACTS.deskVersion, "26.3.1 (20 December 2026)"] },
      { label: "Databases", cells: ["PostgreSQL 15–19 and Postgres-compatible services", "PostgreSQL", "Over 100 through JDBC drivers: PostgreSQL, MySQL, SQL Server, Oracle, SQLite and more"] },
      { label: "AI models", cells: [NEXQL_FACTS.vscAi, NEXQL_FACTS.deskAi, "AI chat with your own provider in Community. More AI features in PRO"] },
      { label: "MCP server for AI apps", cells: [NEXQL_FACTS.vscMcp, NEXQL_FACTS.deskMcp, "In the Lite, Enterprise and Ultimate editions"] },
    ],
    pickThem: [
      "You work with MySQL, SQL Server, Oracle or other databases as well as Postgres.",
      "You need a visual query builder, mock data or Git sync, and are happy to pay for a PRO edition.",
      "You view PostGIS data on a map.",
    ],
    pickUs: [
      "Your work is PostgreSQL, and you want a tool that knows only that.",
      "You want it in VS Code next to your code, or in a native app that starts in about half a second.",
      "You want schema diff, ER design and an MCP server for your AI apps without a paid edition.",
    ],
    groups: [
      {
        title: "Editor and queries",
        rows: [
          { label: "SQL editor with schema-aware completion", cells: ["yes", "yes", "yes"] },
          { label: "SQL notebooks (cells saved as .pgsql)", cells: [["yes", "5 per connection on Free"], "yes", "no"] },
          { label: "Graphical EXPLAIN", cells: ["yes", "yes", "yes"] },
          { label: "Query history", cells: ["yes", ["yes", "encrypted"], "yes"] },
          { label: "Visual query builder", cells: ["no", "no", "paid"] },
          { label: "PL/pgSQL debugger", cells: ["no", "no", "paid"] },
        ],
      },
      {
        title: "Data",
        rows: [
          { label: "Edit data in the result grid", cells: [["yes", "explicit commit"], ["yes", "SQL preview, then commit"], "yes"] },
          { label: "Export and import", cells: [["yes", "CSV, JSON, Excel"], ["yes", "CSV, JSON, Excel, SQL and more"], ["yes", "CSV, JSON, SQL, XML and more"]] },
          { label: "Backup and restore (pg_dump, pg_restore)", cells: ["yes", "yes", "yes"] },
          { label: "Charts from results", cells: ["yes", "yes", ["partial", "result charts are paid"]] },
          { label: "Compare table data", cells: ["no", "yes", "paid"] },
          { label: "Mock data generator", cells: ["no", "no", "paid"] },
          { label: "PostGIS geometry viewer", cells: ["no", "no", "yes"] },
        ],
      },
      {
        title: "Schema and server",
        rows: [
          { label: "ER diagram", cells: [["yes", "view and design"], "yes", ["yes", "editing is paid"]] },
          { label: "Schema diff", cells: ["yes", "yes", "paid"] },
          { label: "Roles and permissions", cells: ["yes", "yes", "yes"] },
          { label: "Live sessions, with cancel and kill", cells: ["yes", "yes", "yes"] },
          { label: "Job scheduling", cells: [["yes", "pg_cron"], "yes", "paid"] },
        ],
      },
      {
        title: "Safety and AI",
        rows: [
          { label: "Read-only connections", cells: [["yes", "opt-in per connection"], ["yes", "new connections open read-only"], ["yes", "an option per connection"]] },
          { label: "AI chat that knows your schema", cells: [["yes", "hosted model by default"], ["yes", "your model"], ["partial", "more in paid editions"]] },
          { label: "AI waits for you before changes", cells: ["yes", "yes", "unknown"] },
          { label: "MCP server for AI apps", cells: ["yes", "yes", "paid"] },
        ],
      },
      {
        title: "Platform",
        rows: [
          { label: "Databases beyond PostgreSQL", cells: ["no", "no", "yes"] },
          { label: "Translated interface", cells: ["no", "no", "yes"] },
          { label: "Fully open source", cells: [["partial", "MIT core, Pro closed"], "yes", ["yes", "Community"]] },
        ],
      },
    ],
    better: [
      "DBeaver connects to over a hundred databases in one app. NexQL is PostgreSQL only.",
      "Its data transfer covers more formats, it can group rows in the result grid, and it shows PostGIS data on a map.",
      "Its paid editions add a visual query builder, mock data, Git sync and a task scheduler, which NexQL does not have at any price.",
      "Its interface is translated into several languages.",
    ],
    limits: [...VSC_LIMITS, ...DESK_LIMITS, NO_GAPS],
    switching: [
      "NexQL Desktop imports DBeaver’s data-sources.json. Only PostgreSQL connections come across, without passwords, SSL or SSH settings, so check each profile once.",
      "Keep DBeaver for your other databases. NexQL does not try to replace that.",
    ],
    benchKey: "dbeaver",
    sources: [
      { label: "DBeaver editions and prices", href: "https://dbeaver.com/edition/" },
      { label: "DBeaver 26.3 release notes (MCP server editions)", href: "https://dbeaver.com/2026/12/09/dbeaver-26-3/" },
      { label: "DBeaver Community", href: "https://dbeaver.io/" },
      { label: "NexQL Desktop feature matrix, with a source for each cell", href: "https://github.com/NexQL-OSS/desktop/blob/main/bench/FEATURES.md" },
    ],
  },
  {
    slug: "microsoft-postgresql",
    rival: "Microsoft’s PostgreSQL extension",
    rivalShort: "Microsoft PostgreSQL",
    title: "NexQL vs Microsoft’s PostgreSQL extension for VS Code",
    description:
      "Two PostgreSQL extensions for VS Code side by side: NexQL and Microsoft’s PostgreSQL extension. Price, AI, safety and features, with the places where Microsoft’s is better.",
    teaser: "Microsoft’s free extension, built around GitHub Copilot and Azure.",
    h1: "Two Postgres extensions",
    h1em: "for the same editor.",
    intro:
      "Microsoft’s PostgreSQL extension (ms-ossdata.vscode-pgsql) and NexQL both put PostgreSQL inside VS Code. Microsoft’s is built around GitHub Copilot and Azure. NexQL is built around notebooks and a second look before risky SQL. You can install both.",
    columns: [VSC, "Microsoft PostgreSQL"],
    facts: [
      { label: "Price", cells: [NEXQL_FACTS.vscPrice, "Free"] },
      { label: "Licence", cells: [NEXQL_FACTS.vscLicence, "Closed source. Its GitHub repository holds issues and docs, not the code"] },
      { label: "Runs as", cells: [NEXQL_FACTS.vscRuns, "VS Code extension, also on Open VSX for Cursor"] },
      { label: "Latest version", cells: [NEXQL_FACTS.vscVersion, "1.37.1. Generally available since November 2025"] },
      { label: "Databases", cells: ["PostgreSQL 15–19 and Postgres-compatible services", "PostgreSQL, including Azure Database for PostgreSQL, Azure HorizonDB and Microsoft Fabric"] },
      { label: "AI models", cells: [NEXQL_FACTS.vscAi, "GitHub Copilot in VS Code, or Cursor’s own AI in Cursor"] },
      { label: "MCP server for AI apps", cells: [NEXQL_FACTS.vscMcp, "Yes, with its connection, schema, query and plan tools"] },
      { label: "Telemetry", cells: ["Anonymous usage events, on by default, with its own off switch", "Collects telemetry; follows VS Code’s telemetry setting"] },
    ],
    pickThem: [
      "Your databases are on Azure: it signs in with Entra ID and can create, start, stop and clone Azure servers.",
      "You already pay for GitHub Copilot and want Postgres tools inside Copilot chat and agent mode.",
      "You want a local Postgres in Docker in one click, or are moving from Oracle.",
    ],
    pickUs: [
      "You want SQL notebooks you can commit next to your code.",
      "You want AI help without GitHub Copilot, from a hosted model, your own key or a local model.",
      "You want a whole connection read-only, tinted production connections and a check before risky SQL.",
    ],
    groups: [
      {
        title: "Editor and queries",
        rows: [
          { label: "SQL editor with schema-aware completion", cells: ["yes", "yes"] },
          { label: "SQL notebooks (cells saved as .pgsql)", cells: [["yes", "5 per connection on Free"], ["unknown", "not in its docs"]] },
          { label: "Graphical EXPLAIN", cells: ["yes", ["yes", "four views; opens saved plans"]] },
          { label: "Query history", cells: ["yes", "yes"] },
          { label: "psql terminal", cells: ["yes", "yes"] },
          { label: "Warnings for DDL that takes heavy locks", cells: ["yes", ["unknown", "not in its docs"]] },
        ],
      },
      {
        title: "Data",
        rows: [
          { label: "Edit data in the result grid", cells: [["yes", "explicit commit"], ["unknown", "not in its docs"]] },
          { label: "Export results", cells: [["yes", "CSV, JSON, Excel"], ["yes", "CSV, JSON, Excel"]] },
          { label: "Import from files", cells: ["yes", ["partial", "CSV, through Copilot agent mode"]] },
          { label: "Backup and restore (pg_dump, pg_restore)", cells: ["yes", ["partial", "Azure servers only"]] },
          { label: "Charts from results", cells: ["yes", "yes"] },
          { label: "Graph view for Apache AGE", cells: ["no", "yes"] },
        ],
      },
      {
        title: "Schema and server",
        rows: [
          { label: "ER diagram", cells: [["yes", "view and design"], ["yes", "view"]] },
          { label: "Schema diff", cells: ["yes", ["unknown", "not in its docs"]] },
          { label: "Live dashboard and sessions", cells: ["yes", "yes"] },
          { label: "Create a local Postgres in Docker", cells: ["no", "yes"] },
          { label: "Create and manage Azure servers", cells: ["no", "yes"] },
          { label: "Cloud sign-in", cells: [["partial", "AWS IAM"], ["yes", "Entra ID, AWS IAM"]] },
        ],
      },
      {
        title: "Safety and AI",
        rows: [
          { label: "Read-only connections", cells: [["yes", "opt-in, for everything"], ["partial", "a read-only mode for Copilot only"]] },
          { label: "Production connections look different", cells: [["yes", "tinted, with a risk check"], ["partial", "colour-coded server groups"]] },
          { label: "AI chat that knows your schema", cells: [["yes", "no account or key needed"], ["yes", "needs GitHub Copilot"]] },
          { label: "AI waits for you before changes", cells: ["yes", ["yes", "asks first in read/write mode"]] },
          { label: "MCP server for AI apps", cells: ["yes", "yes"] },
        ],
      },
      {
        title: "Platform",
        rows: [
          { label: "Oracle to PostgreSQL migration", cells: ["no", "yes"] },
          { label: "Open source", cells: [["partial", "MIT core, Pro closed"], "no"] },
        ],
      },
    ],
    better: [
      "Microsoft’s extension is free in full, with no paid tier, and Microsoft supports it.",
      "Its Azure support goes much further: Entra ID sign-in, and creating, managing and cloning Azure servers from VS Code.",
      "It creates a local Postgres in Docker, shows Apache AGE graphs, and helps move from Oracle.",
      "If you already use GitHub Copilot, its tools live inside Copilot chat and agent mode with nothing else to set up.",
    ],
    limits: [...VSC_LIMITS, "NexQL for VS Code signs in to AWS with IAM, but not to Azure with Entra ID, and it cannot create or manage cloud servers."],
    switching: [
      "There is nothing to move: both are VS Code extensions and can run side by side, each with its own connections.",
      "If you also want a desktop app or an MCP server outside VS Code, NexQL Desktop and NexQL MCP read the same ~/.config/nexql/config.toml.",
    ],
    sources: [
      { label: "Microsoft Learn: PostgreSQL extension overview", href: "https://learn.microsoft.com/en-us/azure/postgresql/extensions/vs-code-extension/overview" },
      { label: "Microsoft Learn: agent mode and access modes", href: "https://learn.microsoft.com/en-gb/azure/postgresql/development/vs-code-extension/copilot/agent-mode" },
      { label: "Marketplace listing", href: "https://marketplace.visualstudio.com/items?itemName=ms-ossdata.vscode-pgsql" },
      { label: "github.com/microsoft/vscode-pgsql", href: "https://github.com/microsoft/vscode-pgsql" },
    ],
  },
];

export const comparison = (slug: string) => {
  const found = COMPARISONS.find((c) => c.slug === slug);
  if (!found) throw new Error(`No comparison called ${slug}`);
  return found;
};
