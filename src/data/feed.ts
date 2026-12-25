/**
 * RSS 2.0 for the blog feeds (/blog/rss.xml and /blog/tags/<tag>/rss.xml). Each item carries the
 * description as its summary and the whole post in content:encoded, with site links made absolute
 * so readers such as Planet PostgreSQL show them correctly.
 */
import { SITE_URL } from "./site";
import { postHref, type Post } from "./blog";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const cdata = (s: string) => `<![CDATA[${s.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;

/** href="/x" and src="/x" become absolute; protocol-relative "//" is left alone. */
const absolute = (html: string) => html.replace(/\b(href|src)="\/(?!\/)/g, `$1="${SITE_URL}/`);

export async function rss(opts: { title: string; description: string; link: string; self: string; posts: Post[] }) {
  const items = await Promise.all(
    opts.posts.map(async (p) => {
      const url = `${SITE_URL}${postHref(p.slug)}`;
      return [
        "    <item>",
        `      <title>${esc(p.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        `      <pubDate>${p.date.toUTCString()}</pubDate>`,
        `      <dc:creator>${esc(p.author)}</dc:creator>`,
        ...p.tags.map((t) => `      <category>${esc(t)}</category>`),
        `      <description>${esc(p.description)}</description>`,
        `      <content:encoded>${cdata(absolute(await p.html()))}</content:encoded>`,
        "    </item>",
      ].join("\n");
    }),
  );
  const newest = opts.posts[0]?.updated ?? opts.posts[0]?.date;
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    "  <channel>",
    `    <title>${esc(opts.title)}</title>`,
    `    <link>${SITE_URL}${opts.link}</link>`,
    `    <atom:link href="${SITE_URL}${opts.self}" rel="self" type="application/rss+xml"/>`,
    `    <description>${esc(opts.description)}</description>`,
    "    <language>en</language>",
    ...(newest ? [`    <lastBuildDate>${newest.toUTCString()}</lastBuildDate>`] : []),
    ...items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
