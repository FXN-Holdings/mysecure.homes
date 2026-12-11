#!/usr/bin/env node
/**
 * Finds where the products sit on each heading cover (posts with `cover.heading: true`) and writes
 * the box to src/data/cover-focus.json, so small thumbnails can zoom in on the products and centre
 * them instead of showing the empty gradient the title sits on in the full banner.
 *
 * Heading covers are a smooth gradient with cut-out products, so the products are where the image
 * has edges. Box values are fractions of the cover's width and height.
 *
 * Run after adding or changing a heading cover: node scripts/cover-focus.mjs
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const postsDir = path.join(root, "src/content/posts");
const out = path.join(root, "src/data/cover-focus.json");

const W = 400; // analysis width; the height follows the cover's aspect ratio
const EDGE = 10; // luminance step that counts as an edge (the gradient changes by 1-2 per step)
const MIN_HITS = 3; // edge pixels a row or column needs to count as product

const focus = {};
for (const slug of fs.readdirSync(postsDir).sort()) {
  const md = path.join(postsDir, slug, "index.md");
  if (!fs.existsSync(md)) continue;
  const text = fs.readFileSync(md, "utf8");
  const front = text.split(/^---$/m)[1] ?? "";
  if (!/^\s+heading:\s*true\s*$/m.test(front)) continue;
  const src = front.match(/^\s+src:\s*"?\.\/([^"\n]+)"?\s*$/m)?.[1];
  if (!src) continue;

  const { data, info } = await sharp(path.join(postsDir, slug, src))
    .resize({ width: W })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const cols = new Array(w).fill(0);
  const rows = new Array(h).fill(0);
  // Only the right half: the left of a heading cover is where the title goes.
  for (let y = 1; y < h - 1; y++) {
    for (let x = Math.floor(w * 0.45); x < w - 1; x++) {
      const i = y * w + x;
      const edge = Math.abs(data[i + 1] - data[i - 1]) + Math.abs(data[i + w] - data[i - w]);
      if (edge > EDGE) {
        cols[x]++;
        rows[y]++;
      }
    }
  }
  const first = (a) => a.findIndex((n) => n >= MIN_HITS);
  const last = (a) => a.length - 1 - [...a].reverse().findIndex((n) => n >= MIN_HITS);
  const x0 = first(cols);
  const y0 = first(rows);
  if (x0 < 0 || y0 < 0) continue;
  const r = (n) => Math.round(n * 1000) / 1000;
  focus[slug] = { x0: r(x0 / w), x1: r((last(cols) + 1) / w), y0: r(y0 / h), y1: r((last(rows) + 1) / h), ratio: r(w / h) };
}

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(focus, null, 1) + "\n");
console.log(`cover-focus: ${Object.keys(focus).length} heading covers → ${path.relative(root, out)}`);
