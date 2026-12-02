/**
 * Post-build: bundle dist/server/entry.mjs → dist/client/_worker.js
 *
 * @astrojs/cloudflare v14+ outputs the Worker to dist/server/ and static
 * assets to dist/client/. Cloudflare Pages expects _worker.js inside
 * pages_build_output_dir (dist/client/), so we bundle the server entry here.
 */
import { build } from "esbuild";
import { existsSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const root = dirname(fileURLToPath(import.meta.url));
const entry = join(root, "dist/server/entry.mjs");
const outfile = join(root, "dist/client/_worker.js");

if (!existsSync(entry)) {
  console.error("build-worker: dist/server/entry.mjs not found — run astro build first");
  process.exit(1);
}

await build({
  entryPoints: [entry],
  bundle: true,
  platform: "browser",
  conditions: ["workerd", "worker", "browser"],
  external: ["cloudflare:*", "node:*"],
  format: "esm",
  target: "es2022",
  outfile,
  minify: false,
  sourcemap: false,
  logLevel: "info",
});

console.log("build-worker: dist/client/_worker.js written");
