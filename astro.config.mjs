// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { unified } from "@astrojs/markdown-remark";
import rehypeSlug from "rehype-slug";
import { siteConfig } from "./src/config/site.ts";

import node from "@astrojs/node";

export default defineConfig({
  site: siteConfig.siteUrl,
  integrations: [sitemap()],

  markdown: {
    processor: unified({
      rehypePlugins: [rehypeSlug],
    }),
  },

  vite: {
    plugins: [tailwindcss()],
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
