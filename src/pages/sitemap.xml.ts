import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

// Built from the content collections at request time because posts and
// projects are SSR routes, which @astrojs/sitemap cannot discover.

type SitemapEntry = { path: string; lastmod?: Date };

const escapeXml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

export const GET: APIRoute = async ({ site, url }) => {
  const origin = site ?? url.origin;

  const posts = (await getCollection("blog")).filter(({ data }) => !data.draft);
  const projects = (await getCollection("project")).filter(
    ({ data }) => !data.draft
  );
  const tags = [...new Set(posts.flatMap(({ data }) => data.tags))];

  const latestPost = posts
    .map(({ data }) => data.lastModified ?? data.pubDate)
    .sort((a, b) => b.getTime() - a.getTime())[0];

  const entries: SitemapEntry[] = [
    { path: "/", lastmod: latestPost },
    { path: "/blog", lastmod: latestPost },
    { path: "/portfolio" },
    { path: "/tags" },
    ...posts.map(({ slug, data }) => ({
      path: `/posts/${slug}`,
      lastmod: data.lastModified ?? data.pubDate,
    })),
    ...projects.map(({ slug }) => ({ path: `/projects/${slug}` })),
    ...tags.map((tag) => ({ path: `/tags/${encodeURIComponent(tag)}` })),
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(({ path, lastmod }) => {
    const loc = `<loc>${escapeXml(new URL(path, origin).href)}</loc>`;
    const mod = lastmod
      ? `<lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>`
      : "";
    return `  <url>${loc}${mod}</url>`;
  })
  .join("\n")}
</urlset>
`;

  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
