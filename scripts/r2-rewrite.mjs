#!/usr/bin/env node
// Last step of `npm run build`: points the images of the ready-made pages (article covers and diagrams) at the
// Cloudflare R2 bucket, https://media.mysecure.homes, where they have the same path. The files also stay in the build,
// so pages the server renders (header menu covers, /_image) and old links keep working. deploy.sh uploads them first.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const client = join(process.env.OUT_DIR || "dist", "client");
const IMAGE =
  /(?<![\w.%/~-])(?:https:\/\/(?:www\.)?mysecure\.homes)?(\/(?:_astro|diagrams|products|brand-logos)\/[\w.~%/@-]+\.(?:jpe?g|png|webp|avif|gif|svg))/gi;

let references = 0;
let pages = 0;
for (const entry of readdirSync(client, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !/\.(html|xml)$/.test(entry.name)) continue;
  const file = join(entry.parentPath, entry.name);
  const before = readFileSync(file, "utf8");
  const after = before.replace(IMAGE, (match, path) => {
    if (!existsSync(join(client, decodeURIComponent(path)))) return match;
    references++;
    return `https://media.mysecure.homes${path}`;
  });
  if (after === before) continue;
  writeFileSync(file, after);
  pages++;
}
console.log(`R2 images: ${references} reference(s) in ${pages} page(s) now use media.mysecure.homes`);
