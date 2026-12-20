import { siteConfig } from "@/config/site";

// Let crawlers read the canonical URLs on sorted and filtered listings.
// Paged lists (?page=2) stay open: they are how crawlers reach every product.
export function GET() {
  return new Response(
    `User-agent: *
Allow: /
Disallow: /cdn-cgi/

Sitemap: ${siteConfig.siteUrl}/sitemap-index.xml
`,
    {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
    },
  );
}
