// Top-level pages and section indexes, found from the route files. The footer and the sitemap page
// (/site-map) both list them, so a new page shows up in both by itself.
const routeFiles = Object.keys(import.meta.glob(["/src/pages/*.astro", "/src/pages/*/index.astro"]));
const skip = new Set(["index", "404"]);
const labelFor: Record<string, string> = {
  categories: "Product categories",
  "all-products": "All products",
  coupons: "Coupon codes",
  about: "About us",
  contact: "Contact us",
  terms: "Terms of use",
  "site-map": "Sitemap",
};
const isLegal = (slug: string) => /privacy|terms|cookie|disclaimer|disclosure/.test(slug);
const pages = routeFiles
  .map((file) => file.replace(/^\/src\/pages\//, "").replace(/(\/index)?\.astro$/, ""))
  .filter((slug) => !skip.has(slug) && !slug.includes("["))
  .map((slug) => {
    const words = slug.replace(/-/g, " ");
    return {
      slug,
      href: `/${slug}`,
      label:
        labelFor[slug] ??
        (isLegal(slug)
          ? words.replace(/\b\w/g, (c) => c.toUpperCase())
          : words[0].toUpperCase() + words.slice(1)),
    };
  });

export const sitePages = [
  { slug: "articles", href: "/articles", label: "All guides" },
  ...pages.filter((p) => !isLegal(p.slug)),
].sort((a, b) => a.label.localeCompare(b.label));

export const legalPages = pages
  .filter((p) => isLegal(p.slug))
  .sort((a, b) => a.label.localeCompare(b.label));
