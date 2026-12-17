/**
 * The product tables (schema.sql), held in memory.
 * data/catalog.json is written from Directus by pim.fxnstudio.com sync/bin/export-mysecure.mjs --from-directus (since 10 Dec 2026). Do not edit it by hand.
 * `db` has the same prepare().bind().first()/all() calls as Cloudflare D1, so the pages' queries did not change.
 *
 * Live catalog (11 Dec 2026): new prices and offers go live without a rebuild. The build bundles data/catalog.json as a
 * fallback; at runtime the server uses data/catalog.live.json when it exists (CATALOG_LIVE_FILE overrides the path),
 * checks it at most every RECHECK_MS and rebuilds the tables when it changes. Only the published copy is read, never
 * data/catalog.json itself: the weekly Crontab UI price job writes catalog.live.json after the
 * price guard passed and the export is committed, and deploy.sh writes it with each deploy. A file that does not parse
 * is ignored and the last good catalog stays.
 */
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import bundledCatalog from "../../data/catalog.json";
// Our own background-removed images (scripts/bulk-remove-product-bg.mjs), keyed by product slug: files in
// public/products, served from Cloudflare R2 under the same path (scripts/r2/).
// Kept out of catalog.json since that file is overwritten on every catalog export.
import imageOverrides from "../../data/product-image-overrides.json";

const overriddenImageUrl =
  (imageOverrides as { products?: Record<string, { path: string }> }).products ?? {};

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

type Catalog = typeof bundledCatalog;

function buildTables(catalog: Catalog) {
  const sqlite = new DatabaseSync(":memory:");
  for (const [table, columns] of Object.entries(tables)) {
    sqlite.exec(
      `CREATE TABLE ${table} (${columns.map((c) => (c === "id" ? "id INTEGER PRIMARY KEY" : c)).join(", ")})`,
    );
    const insert = sqlite.prepare(
      `INSERT INTO ${table} VALUES (${columns.map(() => "?").join(", ")})`,
    );
    for (let row of (catalog as unknown as Record<string, Record<string, SQLInputValue>[]>)[
      table
    ]) {
      if (table === "products" && typeof row.slug === "string" && overriddenImageUrl[row.slug]) {
        row = { ...row, image_url: `https://media.mysecure.homes${overriddenImageUrl[row.slug].path}` };
      }
      insert.run(...columns.map((c) => row[c] ?? null));
    }
  }
  sqlite.exec(`
  CREATE INDEX idx_products_brand ON products(brand_id);
  CREATE INDEX idx_products_category ON products(category_id);
  CREATE INDEX idx_offers_product ON offers(product_id);
  CREATE INDEX idx_links_product ON direct_links(product_id);`);
  return sqlite;
}

const LIVE_FILE = resolve(process.env.CATALOG_LIVE_FILE ?? "data/catalog.live.json");
const RECHECK_MS = 15_000;

let catalog: Catalog = bundledCatalog;
let sqlite = buildTables(catalog);
let redirects = redirectMap(catalog);
let liveMtime = 0;
let checkedAt = 0;

function redirectMap(c: Catalog) {
  return new Map(
    ((c as unknown as { redirects?: { from: string; to: string }[] }).redirects ?? []).map((r) => [
      r.from,
      r.to,
    ]),
  );
}

/** Swaps in data/catalog.live.json when it changed since the last look; cheap (one stat) when it did not. */
function refresh() {
  const now = Date.now();
  if (now - checkedAt < RECHECK_MS) return;
  checkedAt = now;
  let mtime: number;
  try {
    mtime = statSync(LIVE_FILE).mtimeMs;
  } catch {
    return; // No live file: keep what we have (the bundled catalog until one is published).
  }
  if (mtime === liveMtime) return;
  try {
    const next = JSON.parse(readFileSync(LIVE_FILE, "utf8")) as Catalog;
    if (!Array.isArray(next.products) || next.products.length === 0) throw new Error("no products");
    const nextDb = buildTables(next);
    [catalog, sqlite, redirects, liveMtime] = [next, nextDb, redirectMap(next), mtime];
    console.log(
      `[catalog] loaded ${LIVE_FILE}: ${next.products.length} products, ${next.offers.length} offers`,
    );
  } catch (err) {
    liveMtime = mtime; // Do not retry the same broken file on every check.
    console.error(
      `[catalog] ignored ${LIVE_FILE}, kept the last good catalog: ${(err as Error).message}`,
    );
  }
}

/** The current catalog (live copy when there is one). Read it per request, not once at module load. */
export function getCatalog(): Catalog {
  refresh();
  return catalog;
}

const statement = (sql: string, args: SQLInputValue[] = []) => ({
  bind: (...values: SQLInputValue[]) => statement(sql, values),
  first: async <T>() => (refresh(), (sqlite.prepare(sql).get(...args) as T | undefined) ?? null),
  all: async <T>() => (refresh(), { results: sqlite.prepare(sql).all(...args) as T[] }),
});

export const db = { prepare: (sql: string) => statement(sql) };

/** Merged duplicate product pages: old slug -> the slug of the page kept for the same product (301). */
export const productRedirects = {
  get: (slug: string) => (refresh(), redirects.get(slug)),
};
