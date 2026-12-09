// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { unified } from "@astrojs/markdown-remark";
import rehypeSlug from "rehype-slug";
import { readFileSync } from "node:fs";
import { siteConfig } from "./src/config/site.ts";
import { productCategories } from "./src/config/productCategories.ts";
import { priceHistoryPlugin } from "./src/lib/price-history-build.mjs";

import node from "@astrojs/node";

/** @type {{ products: { slug: string, noindex?: number }[], brands: { slug: string }[] }} */
const catalog = JSON.parse(readFileSync(new URL("./data/catalog.json", import.meta.url), "utf8"));

export default defineConfig({
  site: siteConfig.siteUrl,
  integrations: [
    sitemap({
      // Product pages are rendered by the server, so the sitemap cannot find them by itself.
      customPages: [
        // Pages hidden from search engines (noindex) stay out of the sitemap.
        ...catalog.products.filter((p) => !p.noindex).map((p) => `/products/${p.slug}/`),
        ...catalog.brands.map((b) => `/brands/${b.slug}/`),
        ...productCategories.map((c) => `/categories/${c.slug}/`),
      ].map((path) => siteConfig.siteUrl + path),
      filter: (page) => !page.endsWith("/new-home/"),
    }),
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
  // deploy.sh builds into dist-new and swaps it in.
  outDir: process.env.OUT_DIR || "./dist",
  redirects: {
    "/newsletter": "/",
    "/special-offers": "/",
    "/brands": "/articles/",
    "/site-map": "/articles/",
  },
});
