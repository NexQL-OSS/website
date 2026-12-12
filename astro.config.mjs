// @ts-check
import { defineConfig } from "astro/config";
import preact from "@astrojs/preact";

// Static marketing site. The backend lives in a separate Vercel project;
// vercel.json rewrites /api/* there, so no adapter/SSR is needed here.
// Preact renders the pages built from the design canvas (src/canvas) to static HTML and hydrates
// their demos; everything else is plain Astro with small inline scripts.
export default defineConfig({
  integrations: [preact()],
  site: "https://nexql.astrx.dev",
  build: {
    // Emit predictable asset paths; keeps parity with the current /assets, /js layout.
    assets: "_astro",
  },
});
