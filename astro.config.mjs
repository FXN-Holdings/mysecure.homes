// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { unified } from "@astrojs/markdown-remark";
import rehypeSlug from "rehype-slug";
import { copyFileSync, readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { siteConfig } from "./src/config/site.ts";
import { authorProfiles } from "./src/config/authors.ts";
import { categorySlugs } from "./src/config/categories.ts";
import { productCategories, categoryRedirects } from "./src/config/productCategories.ts";
import { laterPages } from "./src/lib/paging.ts";
import { isIndexableProduct } from "./src/config/productIndexing.ts";
import { priceHistoryPlugin } from "./src/lib/price-history-build.mjs";

import node from "@astrojs/node";

// Last-modified date for each article in the sitemap: the time of the last git commit that touched
// it (articles are rewritten after publishing, so the publish date would understate changes).
// Uncommitted or untracked articles get no date.
const articleLastmod = new Map();
for (const dir of readdirSync(new URL("./src/content/posts/", import.meta.url))) {
  try {
    const iso = execFileSync(
      "git",
      ["log", "-1", "--format=%cI", "--", `src/content/posts/${dir}`],
      {
        cwd: new URL(".", import.meta.url),
        encoding: "utf8",
      },
    ).trim();
    if (iso) articleLastmod.set(dir, iso);
  } catch {
    // Not a git checkout: leave lastmod out.
  }
}

// Article topics with no published guide are noindex (src/pages/article-category/[category].astro), so they
// stay out of the sitemap too. Read from each article's front matter: category, and draft.
const postsDir = new URL("./src/content/posts/", import.meta.url);
const publishedCategories = new Set();
for (const dir of readdirSync(postsDir)) {
  for (const file of ["index.md", "index.mdx"]) {
    let text;
    try {
      text = readFileSync(new URL(`${dir}/${file}`, postsDir), "utf8");
    } catch {
      continue;
    }
    const front = /^---\n([\s\S]*?)\n---/.exec(text)?.[1] ?? "";
    if (/^draft:\s*true\s*$/m.test(front)) continue;
    const category = /^category:\s*"?([^"\n]+?)"?\s*$/m.exec(front)?.[1];
    if (category) publishedCategories.add(category);
  }
}
const emptyTopicPaths = Object.entries(categorySlugs)
  .filter(([category]) => !publishedCategories.has(category))
  .map(([, slug]) => `/article-category/${slug}`);

/** @type {{ products: { slug: string, noindex?: number, brand_id?: number, category_id?: number }[], brands: { id: number, slug: string }[], product_categories: { id: number, slug: string }[] }} */
const catalog = JSON.parse(readFileSync(new URL("./data/catalog.json", import.meta.url), "utf8"));

// Page 2 and later of the product lists, each a canonical address of its own.
const categoryIds = new Map(catalog.product_categories.map((c) => [c.slug, c.id]));
/** @param {string} slug @returns {number} */
const productsBelow = (slug) =>
  catalog.products.filter((p) => p.category_id === categoryIds.get(slug)).length +
  productCategories
    .filter((c) => c.parentSlug === slug)
    .reduce((sum, c) => sum + productsBelow(c.slug), 0);
/** @param {string} path @param {number} count */
const laterAddresses = (path, count) => laterPages(count).map((page) => `${path}?page=${page}`);
const pagedLists = [
  ...laterAddresses("/all-products", catalog.products.length),
  ...productCategories.flatMap((c) => laterAddresses(`/categories/${c.slug}`, productsBelow(c.slug))),
  ...catalog.brands.flatMap((b) =>
    laterAddresses(`/brands/${b.slug}`, catalog.products.filter((p) => p.brand_id === b.id).length),
  ),
];

// One sitemap file per kind of page (sitemap-articles-0.xml and so on). Everything else goes in sitemap-pages-0.xml.
/** @param {RegExp} path */
const pagesUnder = (path) => (/** @type {import("@astrojs/sitemap").SitemapItem} */ item) =>
  path.test(new URL(item.url).pathname) ? item : undefined;

// Search Console knows the old site's sitemap address, /sitemap.xml, and the footer links to it. It is a copy of
// the index that robots.txt names, /sitemap-index.xml.
/** @type {import("astro").AstroIntegration} */
const sitemapAtOldAddress = {
  name: "sitemap-at-old-address",
  hooks: {
    "astro:build:done": ({ dir }) =>
      copyFileSync(new URL("sitemap-index.xml", dir), new URL("sitemap.xml", dir)),
  },
};

export default defineConfig({
  site: siteConfig.siteUrl,
  // The addresses Google indexed on the old site have no trailing slash. Keep them: links, canonicals and the
  // sitemap leave it off, and the server sends /about/ to /about with a 301.
  trailingSlash: "never",
  integrations: [
    sitemap({
      // Product pages are rendered by the server, so the sitemap cannot find them by itself.
      customPages: [
        // Pages hidden from search engines (noindex) stay out of the sitemap.
        ...catalog.products.filter(isIndexableProduct).map((p) => `/products/${p.slug}`),
        ...catalog.brands.map((b) => `/brands/${b.slug}`),
        ...productCategories.map((c) => `/categories/${c.slug}`),
        ...pagedLists,
      ].map((path) => siteConfig.siteUrl + path),
      // Exclude the retired preview, the search page and empty article topics.
      filter: (page) =>
        !page.endsWith("/new-home") &&
        !page.endsWith("/search") &&
        !emptyTopicPaths.some((path) => page.endsWith(path)),
      serialize(item) {
        const m = /\/articles\/([^/]+)$/.exec(new URL(item.url).pathname);
        const lastmod = m && articleLastmod.get(m[1]);
        if (lastmod) item.lastmod = lastmod;
        return item;
      },
      chunks: {
        // Article pages only: the numbered pages of the article list (/articles/2) stay with the other pages.
        articles: pagesUnder(/^\/articles\/(?!\d+$)/),
        products: pagesUnder(/^\/products\//),
        categories: pagesUnder(/^\/(?:categories|article-category)(?:\/|$)/),
        brands: pagesUnder(/^\/brands(?:\/|$)/),
      },
    }),
    sitemapAtOldAddress,
  ],

  image: { endpoint: { route: "/_image", entrypoint: "./src/lib/image-endpoint.ts" } },

  markdown: {
    processor: unified({
      rehypePlugins: [rehypeSlug],
    }),
  },

  vite: {
    plugins: [tailwindcss(), priceHistoryPlugin()],
    server: {
      allowedHosts: ["dev.fxnstudio.com"],
    },
  },

  adapter: node({ mode: "standalone" }),
  // nginx ends HTTPS and forwards the host and protocol. Trusting them for our own hosts lets Astro see the
  // real origin, which its cross-site check on form posts (the contact form) compares against.
  security: {
    allowedDomains: ["mysecure.homes", "www.mysecure.homes", "dev.mysecure.homes"].map(
      (hostname) => ({
        hostname,
        protocol: "https",
      }),
    ),
  },
  // deploy.sh builds into dist-new and swaps it in.
  outDir: process.env.OUT_DIR || "./dist",
  redirects: {
    // Categories merged into another (CONTENT-AND-TAXONOMY-PLAN.md §6): permanent, for both addresses each one had.
    ...Object.fromEntries(
      Object.entries(categoryRedirects).flatMap(([from, to]) =>
        ["/categories", "/products/category"].map((base) => [
          `${base}/${from}`,
          { status: 301, destination: `/categories/${to}` },
        ]),
      ),
    ),
    // The theme built every author page twice; links and structured data use /authors/<slug>.
    ...Object.fromEntries(
      Object.keys(authorProfiles).map((slug) => [
        `/author/${slug}`,
        { status: 301, destination: `/authors/${slug}` },
      ]),
    ),
    // Taken off the site 17 Dec 2026: a recalled air conditioner (its brand page carries the recall notice), and the
    // MEGAFEIS padlock, the brand's only product, for its published security flaws.
    "/products/midea-u-shaped-smart-inverter-window-ac": {
      status: 301,
      destination: "/brands/midea",
    },
    "/products/smart-fingerprint-bluetooth-padlock-water-resistant-blue": {
      status: 301,
      destination: "/categories/biometric-locks",
    },
    "/brands/megafeis": { status: 301, destination: "/categories/biometric-locks" },
    // The single sitemap file before it was split by kind of page (1 Jan 2027).
    "/sitemap-0.xml": { status: 301, destination: "/sitemap.xml" },
    "/new-home": { status: 301, destination: "/" },
    "/newsletter": "/",
    "/special-offers": "/",
  },
});
