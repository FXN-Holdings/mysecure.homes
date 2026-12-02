// patch-cover-src.mjs  —  rewrites cover.src in every article index.md
//                         from a local path to the R2 URL.
//
// Run AFTER upload-to-r2.mjs has succeeded.
// Run: node patch-cover-src.mjs

import { readdirSync, readFileSync, writeFileSync, statSync } from "fs";
import { join, extname } from "path";

const POSTS_DIR = new URL("src/content/posts", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const R2_BASE = "https://media.mysecure.homes/covers";

const slugDirs = readdirSync(POSTS_DIR).filter((d) =>
  statSync(join(POSTS_DIR, d)).isDirectory(),
);

let patched = 0;
let alreadyRemote = 0;
let noMatch = 0;

for (const slug of slugDirs) {
  const mdPath = join(POSTS_DIR, slug, "index.md");
  let md;
  try {
    md = readFileSync(mdPath, "utf-8");
  } catch {
    console.warn(`  ⚠  no index.md in ${slug}`);
    continue;
  }

  // Already a remote URL — skip
  if (/src:\s+https?:\/\//.test(md)) {
    alreadyRemote++;
    continue;
  }

  // Find the local cover filename from the directory
  const files = readdirSync(join(POSTS_DIR, slug));
  const coverFile = files.find((f) => /^cover\.(jpg|jpeg|png|webp|avif|gif)$/i.test(f));
  if (!coverFile) {
    console.warn(`  ⚠  no cover file in ${slug}`);
    noMatch++;
    continue;
  }

  const r2Url = `${R2_BASE}/${slug}/${coverFile}`;

  // Replace  src: ./cover.<ext>  or  src: cover.<ext>  with the R2 URL
  const updated = md.replace(
    /^(\s+src:\s+)\.?\/?cover\.[a-z]+\s*$/im,
    `$1${r2Url}`,
  );

  if (updated === md) {
    console.warn(`  ⚠  no src: pattern matched in ${slug}`);
    noMatch++;
    continue;
  }

  writeFileSync(mdPath, updated, "utf-8");
  console.log(`  ✓ ${slug}`);
  patched++;
}

console.log(`\n✓ patched: ${patched}  already-remote: ${alreadyRemote}  no-match: ${noMatch}`);
