import { siteConfig } from "@/config/site";

// Sorted and filtered lists repeat the plain list in another order (about 1,300 addresses), so crawlers skip them.
// Paged lists (?page=2) stay open: they are how crawlers reach every product.
export function GET() {
  return new Response(
    `User-agent: *
Allow: /
Disallow: /*?*sort=
Disallow: /*?*brand=
Disallow: /*?*category=
Disallow: /*?*topic=

Sitemap: ${siteConfig.siteUrl}/sitemap-index.xml
`,
    {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
    },
  );
}
