/**
 * The product tables (schema.sql), loaded into memory from data/catalog.json when the server starts.
 * That file is written from Directus by pim.fxnstudio.com sync/bin/export-mysecure.mjs --from-directus (since 10 Dec 2026). Do not edit it by hand.
 * `db` has the same prepare().bind().first()/all() calls as Cloudflare D1, so the pages' queries did not change.
 */
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import catalog from "../../data/catalog.json";
// Local background-removed images (scripts/bulk-remove-product-bg.mjs), keyed by product slug.
// Kept out of catalog.json since that file is overwritten on every catalog export.
import imageOverrides from "../../data/product-image-overrides.json";

const overriddenImageUrl = (
  (imageOverrides as { products?: Record<string, { path: string }> }).products ?? {}
);

// Columns the pages use. Every table exists even when the export has no rows for it.
const tables = {
  brands: ["id", "slug", "name", "logo_url"],
  product_categories: ["id", "slug", "name", "description"],
  products: [
    "id",
    "slug",
    "title",
    "brand_id",
    "category_id",
    "description",
    "content",
    "image_url",
    "asin",
    "mpn",
    "upc",
    "ean",
    "highlights",
    "specs",
    "faqs",
    // 1 = hidden from search engines (product never confirmed); set in pim sync/config/mysecure-pages.json.
    "noindex",
  ],
  offers: ["product_id", "retailer", "price", "original_price", "affiliate_url", "in_stock"],
  direct_links: ["product_id", "retailer", "url", "price", "checked_at"],
};

const sqlite = new DatabaseSync(":memory:");
for (const [table, columns] of Object.entries(tables)) {
  sqlite.exec(
    `CREATE TABLE ${table} (${columns.map((c) => (c === "id" ? "id INTEGER PRIMARY KEY" : c)).join(", ")})`,
  );
  const insert = sqlite.prepare(
    `INSERT INTO ${table} VALUES (${columns.map(() => "?").join(", ")})`,
  );
  for (let row of (catalog as unknown as Record<string, Record<string, SQLInputValue>[]>)[table]) {
    if (table === "products" && typeof row.slug === "string" && overriddenImageUrl[row.slug]) {
      row = { ...row, image_url: overriddenImageUrl[row.slug].path };
    }
    insert.run(...columns.map((c) => row[c] ?? null));
  }
}
sqlite.exec(`
  CREATE INDEX idx_products_brand ON products(brand_id);
  CREATE INDEX idx_products_category ON products(category_id);
  CREATE INDEX idx_offers_product ON offers(product_id);
  CREATE INDEX idx_links_product ON direct_links(product_id);`);

const statement = (sql: string, args: SQLInputValue[] = []) => ({
  bind: (...values: SQLInputValue[]) => statement(sql, values),
  first: async <T>() => (sqlite.prepare(sql).get(...args) as T | undefined) ?? null,
  all: async <T>() => ({ results: sqlite.prepare(sql).all(...args) as T[] }),
});

export const db = { prepare: (sql: string) => statement(sql) };

/** Merged duplicate product pages: old slug -> the slug of the page kept for the same product (301). */
export const productRedirects = new Map(
  ((catalog as unknown as { redirects?: { from: string; to: string }[] }).redirects ?? []).map((r) => [r.from, r.to]),
);
