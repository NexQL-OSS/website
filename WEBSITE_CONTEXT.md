# Website Context

Last updated: 2026-11-02
Hosting: Vercel (`nexql.astrx.dev`); backend on `api.nexql.astrx.dev` via the `/api/*` rewrite
One site for the whole NexQL family on nexql.astrx.dev: the family home at `/` (products, principles, how they fit), the VS Code extension at `/vscode` (old paths 301 there), NexQL MCP at `/mcp`, NexQL Themes at `/themes`, NexQL Desktop at `/desktop`. The old subdomains (nexql-mcp, nexql-themes, nexql-desktop) 301 here by host (`vercel.json`). Pages from the design canvas share `src/canvas` and `src/styles/nexql-web.css`; older pages (docs, legal, per-theme pages) use `src/styles/brand.css`.

## What this website is

The product site for NexQL: a guided story of the extension, an interactive workbench demo, and Razorpay checkout for the paid tiers.

- Show value by simulation and concrete facts, not brochure copy.
- Keep the install CTA one click away (header button, hero, final section).
- One fixed brand palette (Mute Dark / lilac light) with a System / Dark / Light switch, stored in `localStorage` key `nexql-theme` and applied before paint.
- Theme switching across the 39 NexQL themes happens **only inside the workbench demo**. The page links to /themes/gallery for the full gallery; the demo loads theme files from /themes/<file>.json on this site.

## Home page structure

Header nav: **Tour · Playground · Features · MCP · Pricing · Themes ↗ · GitHub · Install — free**

1. **Hero** (`landing/Hero.astro`): release pill → `#changelog`, headline, install command, and a "What you get" ticket listing the story stops.
2. **Story** (`landing/Story.astro`): sticky rail, five stops `#connect #explore #ask #watch #guard` driven by `STOPS` in `src/data/site.ts`. The Ask stop holds the scripted SQL playground (`#ask-demo`, wired by `public/js/playground.js`).
3. **Playground** (`landing/Playground.astro`, `#playground`): the workbench demo in an iframe pointing at `/demo/`. It loads on click, when scrolled near (skipped on Save-Data), or from a `?demo=1&file=&panel=` deep link. Any element with `data-landing-open-demo` opens it.
4. **Sections** (`landing/Sections.astro`): `#mcp` (links to the MCP site rather than listing tools), `#platforms`, `#compare` (table on wide screens, cards on phones), `#pricing`, `#changelog`, `#faq`, `#install`.
5. **Footer** (`SiteFooter.astro`): product, resources, community, plus cross-links to NexQL MCP and NexQL Themes.

Other pages: `/blog` (see Blog below), `/features` and `/features/<slug>` on `DocsLayout`, `/privacy` and `/terms` on `LegalLayout`, `/demo/` (noindex), `device-auth.html` (extension device authorization).

**Platform compatibility:** NexQL works with any PostgreSQL-wire database. The canonical matrix lives in `docs/COMPATIBILITY.md` in the extension repo (linked from the footer).

## The workbench demo (`/demo/`)

A separate page so its legacy CSS (`public/styles/demo.css` → base-theme, workbench-layout, content-panels, interactive) and scripts can't affect the site. Script order on that page: `core-state.js` → `workbench.js` → `demo-embed.js` → `assistant.js` → `tour.js` → `visuals.js` → `landing-capabilities.js` → `feature-story.js` → `theme-loader.mjs` (module) → `bootstrap.js`. `theme-loader.mjs` fetches theme JSON from `https://nexql.astrx.dev/themes/` and repaints the iframe's `:root` only. `demo-embed.js` posts close events to the parent page.

## Pricing tiers

| Tier | Key | Audience | Payment |
|------|-----|----------|---------|
| Free | — | Everyone | $0, Marketplace |
| Sponsor | `sponsor` | Individual pro | Razorpay subscription |
| Singularity | `singularity` | Teams / org | Razorpay subscription, flat org license |

`landing/PageScripts.astro` loads `playground.js`, Razorpay, `pricing.js` and `checkout.js` after the page is idle. The pricing markup in `sections/Pricing.astro` must keep the hooks those scripts bind to (listed in the `Sections.astro` header comment). Full Razorpay setup: `RAZORPAY.md`.

## Blog

- Posts are Markdown files in `src/blog/posts/<slug>.md`, read by `src/data/blog.ts` (frontmatter rules are at the top of that file). Pages: `/blog`, `/blog/<slug>`, `/blog/tags/<tag>`, all on `DocsLayout` with `site="home"`.
- Feeds (RSS 2.0, full post in `content:encoded`): `/blog/rss.xml` for every post, `/blog/tags/<tag>/rss.xml` per tag. `/blog/tags/postgresql/rss.xml` is the feed for Planet PostgreSQL, so give a post the `postgresql` tag only when it is useful with NexQL left out.
- `draft: true` keeps a post out of production builds, the feeds and the sitemap. Drafts build in `astro dev` and on Vercel preview deployments (`VERCEL_ENV=preview`), marked as drafts and noindex.
- To publish: set `draft: false` and the real `date`.

## Compare pages

- `/compare` lists the comparisons; `/compare/pgadmin`, `/compare/dbeaver` and `/compare/microsoft-postgresql` are built by `components/compare/ComparePage.astro` from `src/data/compare.ts`. Linked from the family header (Compare) and the footer's family column.
- Every cell has a source: NexQL from its repos, the other tool from its own site or docs (listed per page). "?" means the docs don't say. Keep "Where X is better" and "NexQL's limits" whole.
- Desktop's measured numbers come from `src/sites/desktop/data/compare.json`, the same data as `/desktop/compare`.
- Re-check prices, versions and cells when you change `CHECKED`.

## Maintenance rules

- `src/styles/brand.css` is the one brand layer for docs, legal and per-theme pages (it used to be vendored from the MCP site; it now lives here).
- Theme data: `npm run sync:themes` (needs a `../vsc-themes` checkout). MCP tool list: `npm run sync:mcp-tools` (needs a nexql-mcp binary). Commit what they write.
- New UI uses brand tokens and scoped styles, never `public/styles/*`.
- Version, URLs and facts live in `src/data/site.ts`. Update `VERSION` and the hero pill copy on each release.
- Don't commit theme JSON here; themes live in the vsc-themes repo.
- Test at 375px and desktop width, in dark and light.
