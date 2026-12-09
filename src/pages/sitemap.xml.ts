import { siteConfig } from "@/config/site";

// Search Console already knows the old site's sitemap address, /sitemap.xml. Serve the same sitemap
// index here (the one robots.txt names is /sitemap-index.xml) so that submission keeps working.
export const prerender = true;

export function GET() {
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${siteConfig.siteUrl}/sitemap-0.xml</loc></sitemap></sitemapindex>`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
}
