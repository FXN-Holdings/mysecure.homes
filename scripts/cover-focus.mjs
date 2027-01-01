#!/usr/bin/env node
/**
 * Finds where the products sit on each heading cover and writes the box to src/data/cover-focus.json,
 * so article pages can centre the products beside the title, and small thumbnails can zoom in on them
 * instead of showing the empty gradient. A heading cover is one with an empty left side: it is recognised
 * from the picture, so a new article needs no flag. `cover.heading: true` forces it. Photos get no entry.
 *
 * Heading covers are a smooth gradient with cut-out products, so the products are where the image
 * has edges. Box values are fractions of the cover's width and height. `tone` says whether the
 * left of the cover, where text sits on article pages, is light or dark, so text placed straight
 * on the gradient can take a colour that reads on it.
 *
 * Runs by itself at the start of every build and dev server (astro.config.mjs).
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
const MAX_LEFT_EDGES = 0.005; // share of edge pixels an empty left side may have

const focus = {};
for (const slug of fs.readdirSync(postsDir).sort()) {
  const md = path.join(postsDir, slug, "index.md");
  if (!fs.existsSync(md)) continue;
  const text = fs.readFileSync(md, "utf8");
  const front = text.split(/^---$/m)[1] ?? "";
  const flagged = /^\s+heading:\s*true\s*$/m.test(front);
  const src = front.match(/^\s+src:\s*["']?\.\/([^"'\n]+)["']?\s*$/m)?.[1];
  if (!src) continue;

  const { data, info } = await sharp(path.join(postsDir, slug, src))
    .resize({ width: W })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const cols = new Array(w).fill(0);
  const rows = new Array(h).fill(0);
  // Products count in the right half only: the left of a heading cover is where the title goes.
  const split = Math.floor(w * 0.45);
  let leftEdges = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const edge = Math.abs(data[i + 1] - data[i - 1]) + Math.abs(data[i + w] - data[i - w]);
      if (edge <= EDGE) continue;
      if (x < split) leftEdges++;
      else {
        cols[x]++;
        rows[y]++;
      }
    }
  }
  if (!flagged && leftEdges / (split * h) > MAX_LEFT_EDGES) continue;
  // Mean relative luminance of the text area (the left 45%, middle three fifths of the height).
  // Above 0.2, dark ink has more contrast than white; below it, white does.
  let sum = 0;
  let n = 0;
  for (let y = Math.floor(h * 0.2); y < h * 0.8; y++) {
    for (let x = 0; x < w * 0.45; x++) {
      const c = data[y * w + x] / 255;
      sum += c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      n++;
    }
  }
  const tone = sum / n > 0.2 ? "light" : "dark";
  const first = (a) => a.findIndex((n) => n >= MIN_HITS);
  const last = (a) => a.length - 1 - [...a].reverse().findIndex((n) => n >= MIN_HITS);
  const x0 = first(cols);
  const y0 = first(rows);
  if (x0 < 0 || y0 < 0) continue;
  const r = (n) => Math.round(n * 1000) / 1000;
  focus[slug] = { x0: r(x0 / w), x1: r((last(cols) + 1) / w), y0: r(y0 / h), y1: r((last(rows) + 1) / h), ratio: r(w / h), tone };
}

fs.mkdirSync(path.dirname(out), { recursive: true });
const json = JSON.stringify(focus, null, 1) + "\n";
if (!fs.existsSync(out) || fs.readFileSync(out, "utf8") !== json) fs.writeFileSync(out, json);
console.log(`cover-focus: ${Object.keys(focus).length} heading covers → ${path.relative(root, out)}`);
