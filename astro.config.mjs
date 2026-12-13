// @ts-check
import { defineConfig } from "astro/config";
import preact from "@astrojs/preact";
import sitemap from "@astrojs/sitemap";

// Static site for the whole NexQL family: the family home at /, NexQL for VS Code at /vscode, NexQL MCP at /mcp,
// NexQL Themes at /themes and NexQL Desktop at /desktop (their code lives in src/sites/<name>).
// The backend lives in a separate Vercel project; vercel.json rewrites /api/* there, so no
// adapter/SSR is needed here.
// Preact renders the pages built from the design canvas (src/canvas) to static HTML and hydrates
// their demos; everything else is plain Astro with small inline scripts.
export default defineConfig({
  // /themes/<file>.json are data files (public/themes), not pages; /demo is the legacy workbench.
  integrations: [preact(), sitemap({ filter: (page) => !/\/vscode\/demo\/?$/.test(page) })],
  site: "https://nexql.astrx.dev",
  // Code in Markdown is coloured through CSS variables (--astro-code-*, set in brand.css), so it follows
  // light and dark mode instead of a fixed dark palette.
  markdown: {
    shikiConfig: { theme: "css-variables" },
  },
  build: {
    // Emit predictable asset paths; keeps parity with the current /assets, /js layout.
    assets: "_astro",
  },
});
