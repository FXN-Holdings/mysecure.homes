// upload-to-r2.mjs  —  uploads cover images to Cloudflare R2
//
// Prerequisites:
//   1. Create the R2 bucket in the Cloudflare dashboard (or: wrangler r2 bucket create mysecure-media)
//   2. Set custom domain media.mysecure.homes on the bucket in the dashboard
//   3. Run: npx wrangler login   (once, opens browser auth)
//   4. Run: node upload-to-r2.mjs
//
// Uploads each cover to: r2://mysecure-media/covers/<slug>/cover.<ext>
// Public URL:              https://media.mysecure.homes/covers/<slug>/cover.<ext>

import { readdirSync, statSync } from "fs";
import { join, extname, basename } from "path";
import { execSync } from "child_process";

const BUCKET = "mysecure-media";
const POSTS_DIR = new URL("src/content/posts", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");

const contentTypes = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
};

const slugDirs = readdirSync(POSTS_DIR).filter((d) =>
  statSync(join(POSTS_DIR, d)).isDirectory(),
);

let uploaded = 0;
let skipped = 0;
const results = [];

for (const slug of slugDirs) {
  const dir = join(POSTS_DIR, slug);
  const files = readdirSync(dir);
  const coverFile = files.find((f) => /^cover\.(jpg|jpeg|png|webp|avif|gif)$/i.test(f));

  if (!coverFile) {
    console.warn(`  ⚠  no cover in ${slug}`);
    skipped++;
    continue;
  }

  const localPath = join(dir, coverFile);
  const ext = extname(coverFile).toLowerCase();
  const r2Key = `covers/${slug}/${coverFile}`;
  const publicUrl = `https://media.mysecure.homes/${r2Key}`;
  const contentType = contentTypes[ext] ?? "application/octet-stream";

  process.stdout.write(`  → ${r2Key} … `);
  try {
    execSync(
      `npx wrangler r2 object put "${BUCKET}/${r2Key}" --file "${localPath}" --content-type "${contentType}"`,
      { stdio: "pipe" },
    );
    console.log("✓");
    uploaded++;
    results.push({ slug, coverFile, publicUrl });
  } catch (err) {
    console.log("✗");
    console.error(`    ${err.stderr?.toString().trim() ?? err.message}`);
    skipped++;
  }
}

console.log(`\n✓ ${uploaded} uploaded, ${skipped} skipped/failed`);

// Print the mapping for patch-cover-src.mjs
console.log("\nURL map (paste into patch-cover-src.mjs if needed):");
for (const { slug, publicUrl } of results) {
  console.log(`  "${slug}": "${publicUrl}",`);
}
