/**
 * Bulk background removal for product images.
 *
 * data/catalog.json is generated remotely by AtroPIM (see src/lib/db.ts) and gets
 * overwritten on every sync, so this script never edits image_url there. Instead it
 * downloads each product's current image through fal.ai's rembg model, saves the
 * transparent result under public/products/, and records slug -> local path in
 * data/product-image-overrides.json. src/lib/db.ts reads that file and swaps in the
 * local PNG at load time, so overrides survive PIM re-syncs and never touch the
 * original Amazon image.
 *
 * Usage:
 *   node --env-file=.env.local scripts/bulk-remove-product-bg.mjs [--limit N] [--force] [--slug <slug>] [--concurrency N]
 */
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = new URL("..", import.meta.url).pathname;
const CATALOG_PATH = path.join(ROOT, "data/catalog.json");
const OVERRIDES_PATH = path.join(ROOT, "data/product-image-overrides.json");
const OUTPUT_DIR = path.join(ROOT, "public/products");

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const value = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};

const FORCE = flag("force");
const LIMIT = value("limit", null) ? Number(value("limit", null)) : null;
const ONLY_SLUG = value("slug", null);
const CONCURRENCY = Number(value("concurrency", "4"));

const FAL_KEY = process.env.FAL_KEY;
const FAL_MODEL = process.env.FAL_BACKGROUND_REMOVAL_MODEL || "fal-ai/imageutils/rembg";
const FAL_ENABLED = process.env.FAL_BACKGROUND_REMOVAL_ENABLED === "true";

if (!FAL_KEY) {
  console.error("FAL_KEY is not set. Run with: node --env-file=.env.local scripts/bulk-remove-product-bg.mjs");
  process.exit(1);
}
if (!FAL_ENABLED) {
  console.error(
    "FAL_BACKGROUND_REMOVAL_ENABLED is not 'true' in .env.local. This gate exists because this script " +
      "downloads every product's Amazon image and calls a paid external API. Set it to 'true' to proceed.",
  );
  process.exit(1);
}

async function loadJson(filePath, fallback) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return fallback;
    throw err;
  }
}

async function removeBackground(imageUrl) {
  const res = await fetch(`https://fal.run/${FAL_MODEL}`, {
    method: "POST",
    headers: {
      Authorization: `Key ${FAL_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ image_url: imageUrl }),
  });
  if (!res.ok) {
    throw new Error(`fal.ai ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
  const data = await res.json();
  const resultUrl = data?.image?.url;
  if (!resultUrl) throw new Error(`fal.ai returned no image: ${JSON.stringify(data).slice(0, 300)}`);
  return resultUrl;
}

// fal returns full-resolution PNGs (often 1-2k px, ~1 MB). Product tiles and pages never show them larger
// than ~800px, so resize and palette-quantise: about a tenth of the size with no visible loss on product shots.
const optimizePng = (input) =>
  sharp(input)
    .resize({ width: 800, height: 800, fit: "inside", withoutEnlargement: true })
    .png({ compressionLevel: 9, palette: true, quality: 90, effort: 10 })
    .toBuffer();

async function downloadToFile(url, destPath) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download ${res.status} for ${url}`);
  const buf = await optimizePng(Buffer.from(await res.arrayBuffer()));
  await writeFile(destPath, buf);
  return buf.length;
}

async function processProduct(product, overrides, stats) {
  const { slug, image_url } = product;
  if (!image_url) {
    stats.skippedNoImage.push(slug);
    return;
  }
  const existing = overrides.products[slug];
  if (!FORCE && existing && existing.original_url === image_url) {
    stats.skippedAlready.push(slug);
    return;
  }

  const destPath = path.join(OUTPUT_DIR, `${slug}.png`);
  const publicPath = `/products/${slug}.png`;

  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const resultUrl = await removeBackground(image_url);
      const bytes = await downloadToFile(resultUrl, destPath);
      overrides.products[slug] = {
        path: publicPath,
        original_url: image_url,
        processed_at: new Date().toISOString(),
        bytes,
      };
      stats.succeeded.push(slug);
      process.stdout.write(`✓ ${slug} (${bytes} bytes)\n`);
      return;
    } catch (err) {
      lastErr = err;
      if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 1000));
    }
  }
  stats.failed.push({ slug, error: String(lastErr) });
  process.stdout.write(`✗ ${slug}: ${lastErr}\n`);
}

async function runPool(items, concurrency, worker) {
  let i = 0;
  const workers = Array.from({ length: concurrency }, async () => {
    while (i < items.length) {
      const idx = i++;
      await worker(items[idx], idx);
    }
  });
  await Promise.all(workers);
}

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });

  const catalog = await loadJson(CATALOG_PATH, null);
  if (!catalog) {
    console.error(`Could not read ${CATALOG_PATH}`);
    process.exit(1);
  }

  const overrides = await loadJson(OVERRIDES_PATH, { products: {} });
  overrides.products ??= {};

  let products = catalog.products;
  if (ONLY_SLUG) products = products.filter((p) => p.slug === ONLY_SLUG);
  if (LIMIT) products = products.slice(0, LIMIT);

  console.log(`Processing ${products.length} product(s) via ${FAL_MODEL} (concurrency ${CONCURRENCY})\n`);

  const stats = { succeeded: [], failed: [], skippedAlready: [], skippedNoImage: [] };

  let processedCount = 0;
  const SAVE_EVERY = 10;
  await runPool(products, CONCURRENCY, async (product) => {
    await processProduct(product, overrides, stats);
    processedCount++;
    if (processedCount % SAVE_EVERY === 0) {
      await writeFile(OVERRIDES_PATH, JSON.stringify(overrides, null, 2));
    }
  });

  overrides.generated_at = new Date().toISOString();
  overrides.model = FAL_MODEL;
  await writeFile(OVERRIDES_PATH, JSON.stringify(overrides, null, 2));

  console.log("\n--- Summary ---");
  console.log(`Succeeded: ${stats.succeeded.length}`);
  console.log(`Failed: ${stats.failed.length}`);
  console.log(`Skipped (already processed): ${stats.skippedAlready.length}`);
  console.log(`Skipped (no image_url): ${stats.skippedNoImage.length}`);
  if (stats.failed.length) {
    console.log("\nFailures:");
    for (const f of stats.failed) console.log(`  ${f.slug}: ${f.error}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
