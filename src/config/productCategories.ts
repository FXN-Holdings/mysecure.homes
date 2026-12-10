// Category pages (title, subtitle, copy, SEO, tree and order). Since 10 Dec 2026 they come from Directus: the daily
// catalog export (pim.fxnstudio.com sync/bin/export-mysecure.mjs --from-directus) writes them to data/catalog.json as
// `category_pages`. Edit category text in Directus (collection `categories`), not here. The slugs are indexed URLs
// (see url-inventory.tsv): never change one without a redirect.
//
// Taxonomy issues are tracked in CONTENT-AND-TAXONOMY-PLAN.md §6.
import catalog from "../../data/catalog.json";

export interface ProductCategory {
  slug: string;
  parentSlug: string | null;
  title: string;
  subtitle: string;
  contentTop: string;
  contentBottom: string;
  seo: { title: string; description: string };
}

interface CategoryPageRow {
  slug: string;
  parent_slug: string | null;
  title: string;
  subtitle: string;
  content_top: string;
  content_bottom: string;
  seo_title: string;
  seo_description: string;
}

/** Old category slugs -> the category they now 301 to (wired into astro.config.mjs). Decided 10 Dec 2026, see
 * CONTENT-AND-TAXONOMY-PLAN.md §6: never on the live menu, no products; climate and light strips are off-topic (§6.4).
 * URL routing, so it stays in the site's code. */
export const categoryRedirects: Record<string, string> = {
  "smart-bulbs-2": "smart-lighting-1",
  "smart-light-switches-3": "smart-lighting-1",
  "smart-light-strips-5": "smart-lighting-1",
  "smart-air-conditioners-15": "smart-appliances1718384391-7618",
  "smart-humidifiers-17": "smart-appliances1718384391-7618",
  "smart-dehumidifiers-18": "smart-appliances1718384391-7618",
};

const rows = (catalog as unknown as { category_pages?: CategoryPageRow[] }).category_pages;
if (!rows?.length) throw new Error("data/catalog.json has no category_pages: run the full catalog export from Directus");

export const productCategories: ProductCategory[] = rows.map((r) => ({
  slug: r.slug,
  parentSlug: r.parent_slug,
  title: r.title,
  subtitle: r.subtitle,
  contentTop: r.content_top,
  contentBottom: r.content_bottom,
  seo: { title: r.seo_title, description: r.seo_description },
}));

export function getProductCategory(slug: string): ProductCategory | undefined {
  return productCategories.find((c) => c.slug === slug);
}

export function getChildCategories(slug: string): ProductCategory[] {
  return productCategories.filter((c) => c.parentSlug === slug);
}
