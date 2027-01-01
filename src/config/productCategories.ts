// Category pages (title, subtitle, copy, SEO, tree and order). They come from Strapi: the catalog export writes them to
// data/catalog.json as `category_pages`. The export reads them from the site's layout (catalog_channels.storefront_layout)
// and each product's category from its placement (catalog_products_channels.storefront_data); the Product Category
// records in Strapi's admin are kept in step but are not exported. The slugs are indexed URLs (see url-inventory.tsv):
// never change one without a redirect.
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
 * CONTENT-AND-TAXONOMY-PLAN.md §6: never on the live menu, no products; climate is off-topic (§6.4).
 * The second group was merged on 1 Jan 2027 and its products moved. URL routing, so it stays in the site's code. */
export const categoryRedirects: Record<string, string> = {
  "smart-air-conditioners-15": "smart-appliances1718384391-7618",
  "smart-humidifiers-17": "smart-appliances1718384391-7618",
  "smart-dehumidifiers-18": "smart-appliances1718384391-7618",

  "smart-plugs1718959205-7265": "smart-plugs-4",
  "smart-outlets": "smart-plugs-4",
  "indoor-cameras-69": "indoor-cameras",
  "smart-surveillance-cameras": "outdoor-cameras",
  "smart-alarms-11": "smart-alarm-systems",
  "smart-home-automation": "smart-home",
};

const rows = (catalog as unknown as { category_pages?: CategoryPageRow[] }).category_pages;
if (!rows?.length) throw new Error("data/catalog.json has no category_pages: run the full catalog export from Strapi");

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

/** The category and everything above it, the top level first: the breadcrumb trail. */
export function getCategoryTrail(slug: string): ProductCategory[] {
  const category = getProductCategory(slug);
  if (!category) return [];
  return [...(category.parentSlug ? getCategoryTrail(category.parentSlug) : []), category];
}

export function getChildCategories(slug: string): ProductCategory[] {
  return productCategories.filter((c) => c.parentSlug === slug);
}
