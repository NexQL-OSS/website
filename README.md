# NexQL Site

The website for the whole NexQL family, deployed as one site on [nexql.astrx.dev](https://nexql.astrx.dev):

| Path | Product | Code |
|---|---|---|
| `/` | Family home: every product, the principles they share, how they fit, where to start | `src/pages/index.astro`, `src/canvas/FamilyHome.js` |
| `/vscode` | NexQL for VS Code (home, tour, playground, pricing, open core, `/vscode/docs`, `/vscode/features`, `/vscode/demo`) | `src/pages/vscode`, `src/components`, `src/data` |
| `/mcp` | NexQL MCP (home, guided setup at `/mcp/start`, install, docs; bundled-in-VS-Code page at `/mcp/vscode`) | `src/pages/mcp`, `src/sites/mcp` |
| `/themes` | NexQL Themes (home, `/themes/gallery`, `/themes/<id>`; theme files at `/themes/<file>.json`) | `src/pages/themes`, `src/sites/themes`, `public/themes` |
| `/desktop` | NexQL Desktop (home, `/desktop/download`) | `src/pages/desktop`, `src/sites/desktop` |

Astro, static output. Pages built from the shared design canvas are Preact components in
`src/canvas` (see `scripts/canvas/README.md`), rendered to HTML at build time and hydrated for
their demos. Docs, legal and per-theme pages use the brand layer in `src/styles/brand.css`. `/privacy`, `/terms`, `/device-auth.html` and `/api/*` stay at the root; the old VS Code paths (`/docs`, `/features`, `/demo`, `/tour`, `/playground`, `/pricing`, `/open-core`) 301 to `/vscode/…`, so links from the extension keep working.

## Run locally

```bash
npm ci
npm run dev        # http://localhost:4321
npm run build      # static output in dist/
```

Pricing and checkout call `/api/*`, which only resolves on a deployed URL (see
below). Locally those requests 404 and the pricing section shows the defaults
baked into the page.

## Data from the product repos

Each product's facts come from its own repo. The synced copies are committed, so a build
never needs the other repos.

| Command | Reads | Writes |
|---|---|---|
| `npm run sync:manifest` | NexQL extension manifest | `src/data/extension-manifest.json` |
| `npm run sync:themes` | `../vsc-themes` (or `THEMES_REPO`) | `public/themes/*.json`, `src/sites/themes/data/generated/themes.json` |
| `npm run sync:mcp-tools` | a `nexql-mcp` binary (`NEXQL_MCP_BIN`) + any database | `src/sites/mcp/data/tools.json` |

Desktop facts (release file names, `--doctor` output, paths) are written by hand in
`src/sites/desktop/data/site.ts` and the canvas pages; keep them in step with NexQL-OSS/desktop.

## Layout

| Path | What |
|---|---|
| `src/canvas/` | Generated Preact components for canvas pages, `routes.js` (canvas artboard → URL), `Chrome.js` (family header/footer for non-canvas pages) |
| `design/canvas/`, `scripts/canvas/` | Canvas sources and the generator |
| `src/layouts/` | `Head` (meta, theme script, fonts), `BaseLayout` (brand.css pages), `CanvasLayout` (canvas pages), `DocsLayout` |
| `src/sites/<name>/` | Components, data, layouts and styles for `/mcp`, `/themes`, `/desktop` |
| `src/pages/vscode/demo.astro` | The interactive workbench demo, kept on its own page so its legacy CSS and scripts stay isolated |
| `src/pages/vscode/features/` | Feature hub and one page per feature (`src/data/feature-stories.ts`) on `DocsLayout` |
| `src/data/site.ts` | Version, URLs and facts used across the VS Code pages |
| `public/js/` | Legacy scripts: the workbench demo, `pricing.js`, `checkout.js` |
| `public/styles/` | Legacy CSS used only by `/demo/` and `device-auth.html` |
| `public/device-auth.html` | Device authorization flow for the extension |
| `public/assets/` | Screenshots, demo GIFs, logos and platform icons |

## Deployment

Deployed to Vercel on `nexql.astrx.dev`, connected to this repo. `nexql-mcp.astrx.dev`, `nexql-themes.astrx.dev` and `nexql-desktop.astrx.dev` should be added to the same Vercel project: `vercel.json` redirects them by host to `/mcp`, `/themes` and `/desktop`, and `/themes/*.json` keeps `Access-Control-Allow-Origin: *`. **Pushes to
`main` deploy automatically** and pull requests get preview URLs.

The backend lives in a separate private repo and is deployed as its own Vercel
project on `api.nexql.astrx.dev`. `vercel.json` rewrites `/api/:path*` there, so
browser requests stay same-origin and no CORS is involved. Frontend code always
calls relative `/api/...` paths; never hardcode the backend host.
