-- mysecure.homes product database schema
-- Apply with: npx wrangler d1 execute mysecure-homes-products --file schema.sql

CREATE TABLE IF NOT EXISTS brands (
  id        INTEGER PRIMARY KEY,
  slug      TEXT UNIQUE NOT NULL,
  name      TEXT NOT NULL,
  logo_url  TEXT
);

CREATE TABLE IF NOT EXISTS product_categories (
  id    INTEGER PRIMARY KEY,
  slug  TEXT UNIQUE NOT NULL,
  name  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id           INTEGER PRIMARY KEY,
  slug         TEXT UNIQUE NOT NULL,
  title        TEXT NOT NULL,
  brand_id     INTEGER REFERENCES brands(id),
  category_id  INTEGER REFERENCES product_categories(id),
  description  TEXT, -- short description
  content      TEXT, -- full description, simple HTML, from AtroPIM
  image_url    TEXT,
  asin         TEXT,
  mpn          TEXT,
  upc          TEXT,
  ean          TEXT,
  highlights   TEXT, -- JSON array of strings
  specs        TEXT, -- JSON array of [name, value] pairs, from AtroPIM
  faqs         TEXT, -- JSON array of [question, answer] pairs, not synced from AtroPIM yet
  created_at   TEXT DEFAULT (datetime('now')),
  updated_at   TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS offers (
  id             INTEGER PRIMARY KEY,
  product_id     INTEGER NOT NULL REFERENCES products(id),
  retailer       TEXT NOT NULL,
  price          REAL NOT NULL,
  original_price REAL,
  currency       TEXT DEFAULT 'USD',
  affiliate_url  TEXT NOT NULL,
  in_stock       INTEGER DEFAULT 1,
  expires_at     TEXT,
  updated_at     TEXT DEFAULT (datetime('now'))
);

-- Links to the exact product at a store, from AtroPIM (export-mysecure-d1.mjs).
-- price is NULL for Amazon: the page keeps the price from offers.
CREATE TABLE IF NOT EXISTS direct_links (
  product_id  INTEGER NOT NULL REFERENCES products(id),
  retailer    TEXT NOT NULL,
  url         TEXT NOT NULL,
  price       REAL,
  checked_at  TEXT NOT NULL,
  PRIMARY KEY (product_id, retailer)
);

CREATE INDEX IF NOT EXISTS idx_products_brand     ON products(brand_id);
CREATE INDEX IF NOT EXISTS idx_products_category  ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_offers_product     ON offers(product_id);
CREATE INDEX IF NOT EXISTS idx_offers_in_stock    ON offers(in_stock);
