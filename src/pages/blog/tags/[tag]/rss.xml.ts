import type { APIRoute, GetStaticPaths } from "astro";
import { BLOG_TITLE, FEED_TAGS, PUBLISHED, tagFeedHref, tagHref } from "../../../../data/blog";
import { rss } from "../../../../data/feed";

// One feed per tag. /blog/tags/postgresql/rss.xml is the one to give Planet PostgreSQL.
export const getStaticPaths: GetStaticPaths = () =>
  FEED_TAGS.map((tag) => ({ params: { tag } }));

export const GET: APIRoute = ({ params }) => {
  const tag = params.tag!;
  return rss({
    title: `${BLOG_TITLE}: ${tag}`,
    description: `Posts tagged ${tag} on the NexQL blog.`,
    link: tagHref(tag),
    self: tagFeedHref(tag),
    posts: PUBLISHED.filter((p) => p.tags.includes(tag)),
  });
};
