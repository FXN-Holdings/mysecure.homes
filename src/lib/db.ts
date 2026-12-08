/**
 * The product tables (schema.sql), loaded into memory from data/catalog.json when the server starts.
 * That file is written from AtroPIM by pim.fxnstudio.com sync/bin/export-mysecure.mjs. Do not edit it by hand.
 * `db` has the same prepare().bind().first()/all() calls as Cloudflare D1, so the pages' queries did not change.
 */
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import catalog from "../../data/catalog.json";

const sqlite = new DatabaseSync(":memory:");
for (const [table, rows] of Object.entries(catalog as Record<string, Record<string, SQLInputValue>[]>)) {
  const columns = Object.keys(rows[0] ?? {});
  if (!columns.length) continue;
  sqlite.exec(`CREATE TABLE ${table} (${columns.map((c) => (c === "id" ? "id INTEGER PRIMARY KEY" : c)).join(", ")})`);
  const insert = sqlite.prepare(`INSERT INTO ${table} (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`);
  for (const row of rows) insert.run(...columns.map((c) => row[c]));
}
// The pages join these even when there are no categories yet.
sqlite.exec(`CREATE TABLE IF NOT EXISTS product_categories (id INTEGER PRIMARY KEY, slug, name, description);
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
