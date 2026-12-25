import type { APIRoute } from "astro";
import { BLOG_DESCRIPTION, BLOG_TITLE, PUBLISHED } from "../../data/blog";
import { rss } from "../../data/feed";

export const GET: APIRoute = () =>
  rss({ title: BLOG_TITLE, description: BLOG_DESCRIPTION, link: "/blog", self: "/blog/rss.xml", posts: PUBLISHED });
