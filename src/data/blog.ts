/**
 * Blog posts: one Markdown file per post in src/blog/posts/<slug>.md. The file name is the slug
 * (/blog/<slug>). Nothing to register: POSTS reads the folder.
 *
 * Frontmatter (the build fails if a required field is missing):
 *   title:       sentence case
 *   description: one or two sentences; the lede, the meta description and the feed summary
 *   date:        YYYY-MM-DD, the day it is published
 *   updated:     optional YYYY-MM-DD
 *   author:      optional, defaults to AUTHOR
 *   tags:        lower-case list; "postgresql" puts the post in /blog/tags/postgresql/rss.xml,
 *                the feed Planet PostgreSQL reads
 *   draft:       true keeps the post out of the production build, the feeds and the sitemap.
 *                Drafts show in `astro dev` and on Vercel preview deployments, marked as drafts.
 *
 * Feeds: /blog/rss.xml (every post) and /blog/tags/<tag>/rss.xml (one tag).
 */
import type { AstroComponentFactory } from "astro/runtime/server/index.js";

export const BLOG_TITLE = "NexQL blog";
export const BLOG_DESCRIPTION = "Notes on PostgreSQL from building NexQL: locks, plans, schema changes and the tools around them.";
export const AUTHOR = "Richie Varghese";

export interface Post {
  slug: string;
  title: string;
  description: string;
  date: Date;
  updated?: Date;
  author: string;
  tags: string[];
  draft: boolean;
  Content: AstroComponentFactory;
  /** The post rendered to HTML, for the feeds. */
  html: () => Promise<string>;
}

interface PostModule {
  frontmatter: Record<string, unknown>;
  Content: AstroComponentFactory;
  compiledContent: () => string | Promise<string>;
}

const files = import.meta.glob<PostModule>("../blog/posts/*.md", { eager: true });

function need<T>(slug: string, fm: Record<string, unknown>, key: string): T {
  const v = fm[key];
  if (v === undefined || v === null || v === "") throw new Error(`blog: ${slug}.md has no "${key}" in its frontmatter`);
  return v as T;
}

function day(slug: string, v: unknown, key: string): Date {
  // YAML may hand over a Date (from another realm, so no instanceof) or the string as written.
  const text = String(v);
  const d = /^\d{4}-\d{2}-\d{2}$/.test(text) ? new Date(`${text}T00:00:00Z`) : new Date(v as string | number | Date);
  if (Number.isNaN(d.getTime())) throw new Error(`blog: ${slug}.md has a "${key}" that is not YYYY-MM-DD`);
  return d;
}

const ALL: Post[] = Object.entries(files)
  .map(([path, mod]) => {
    const slug = path.split("/").pop()!.replace(/\.md$/, "");
    const fm = mod.frontmatter;
    return {
      slug,
      title: need<string>(slug, fm, "title"),
      description: need<string>(slug, fm, "description"),
      date: day(slug, need(slug, fm, "date"), "date"),
      updated: fm.updated ? day(slug, fm.updated, "updated") : undefined,
      author: (fm.author as string) || AUTHOR,
      tags: ((fm.tags as string[]) ?? []).map((t) => String(t).toLowerCase()),
      draft: fm.draft === true,
      Content: mod.Content,
      html: async () => await mod.compiledContent(),
    };
  })
  .sort((a, b) => b.date.getTime() - a.date.getTime() || a.slug.localeCompare(b.slug));

/** Drafts are built only by `astro dev` and on Vercel preview deployments. */
export const SHOW_DRAFTS = import.meta.env.DEV || globalThis.process?.env?.VERCEL_ENV === "preview";

/** The posts that get pages in this build, newest first. */
export const POSTS: Post[] = ALL.filter((p) => SHOW_DRAFTS || !p.draft);

/** The posts that go in the feeds: never drafts. */
export const PUBLISHED: Post[] = ALL.filter((p) => !p.draft);

export const postHref = (slug: string) => `/blog/${slug}`;
export const tagHref = (tag: string) => `/blog/tags/${tag}`;
export const tagFeedHref = (tag: string) => `/blog/tags/${tag}/rss.xml`;

/** Every tag of the posts built here, sorted. */
export const TAGS: string[] = [...new Set(POSTS.flatMap((p) => p.tags))].sort();

/** Tags with a page and a feed: TAGS, plus "postgresql" so the Planet PostgreSQL feed exists
 *  (empty) before the first post with that tag is published. */
export const FEED_TAGS: string[] = [...new Set([...TAGS, "postgresql"])].sort();

export const formatDate = (d: Date) =>
  d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
