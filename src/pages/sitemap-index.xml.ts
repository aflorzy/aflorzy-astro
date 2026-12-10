import type { APIRoute } from "astro";

// Kept so search consoles that were given the old @astrojs/sitemap URL keep
// working; it points at the collection-driven /sitemap.xml.
export const GET: APIRoute = ({ site, url }) => {
  const sitemapURL = new URL("sitemap.xml", site ?? url.origin);
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${sitemapURL.href}</loc></sitemap>
</sitemapindex>
`;

  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
