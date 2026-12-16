/**
 * Inline product boxes for `::product:<slug>::` lines in an article.
 *
 * The article engine (/opt/projects/article-engine, lib/products.mjs) places a marker on its own paragraph right after
 * the text that discusses that kind of product. Here each marker becomes a box: photo, brand, name, up to two of the
 * product's own highlights, and a link to its product page.
 *
 * No price in the box: articles are built once per deploy, so a price frozen into the page would go stale. The product
 * page shows the current offers. A marker whose product is not in the catalogue, or is hidden from search engines
 * (noindex), is removed rather than shown as a broken box.
 */
import { db } from "@/lib/db";
import { productImage } from "@/lib/product-image";

const MARKER = /(?:<p\b[^>]*>\s*)?::product:([a-z0-9-]+)::(?:\s*<\/p>)?/gi;
const MAX_POINT_LENGTH = 180;
const MAX_POINTS = 8;

interface BoxProduct {
  slug: string;
  title: string;
  image_url: string | null;
  highlights: string | null;
  brand_name: string | null;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function productSlugsIn(html: string): string[] {
  return [...html.matchAll(MARKER)].map((m) => m[1].toLowerCase());
}

function points(highlights: string | null): string[] {
  try {
    const list = JSON.parse(highlights ?? "[]");
    return Array.isArray(list)
      ? list
          .filter(
            (p): p is string =>
              typeof p === "string" && p.length > 0 && p.length <= MAX_POINT_LENGTH,
          )
          .slice(0, MAX_POINTS)
      : [];
  } catch {
    return [];
  }
}

function box(p: BoxProduct, rank: number): string {
  const href = `/products/${p.slug}`;
  const allPoints = points(p.highlights);

  // Split: first ⌈n/2⌉ → "What we like", remainder → "Worth knowing" (only when ≥4 points)
  const splitAt = allPoints.length >= 4 ? Math.ceil(allPoints.length / 2) : allPoints.length;
  const pros = allPoints.slice(0, splitAt);
  const cons = allPoints.slice(splitAt);

  const prosHtml = pros.length
    ? `<div class="product-box-pros">
        <p class="product-box-col-heading product-box-col-heading--pros">What we like</p>
        <ul class="product-box-points">${pros.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      </div>`
    : "";

  const consHtml = cons.length
    ? `<div class="product-box-cons">
        <p class="product-box-col-heading product-box-col-heading--cons">Worth knowing</p>
        <ul class="product-box-points product-box-cons-points">${cons.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      </div>`
    : "";

  const bodyHtml =
    prosHtml || consHtml ? `<div class="product-box-body">${prosHtml}${consHtml}</div>` : "";

  return [
    `<aside class="product-box" data-rank="${rank}" aria-label="${esc(`Product: ${p.title}`)}">`,
    `<div class="product-box-header">`,
    p.image_url
      ? `<a class="product-box-media" href="${href}" tabindex="-1" aria-hidden="true"><img src="${esc(productImage(p.image_url, 500))}" alt="" width="1200" height="1200" loading="lazy" decoding="async" /></a>`
      : "",
    `<div class="product-box-header-text">`,
    `<span class="product-box-rank">${rank === 1 ? "TOP PICK" : `#${rank}`}</span>`,
    p.brand_name ? `<p class="product-box-brand">${esc(p.brand_name)}</p>` : "",
    `<p class="product-box-title"><a href="${href}">${esc(p.title)}</a></p>`,
    `</div>`,
    `</div>`,
    bodyHtml,
    `<div class="product-box-footer">`,
    `<a class="product-box-cta" href="${href}">See details and prices<span aria-hidden="true"> →</span></a>`,
    `</div>`,
    `</aside>`,
  ].join("");
}

/** Replace every marker in the rendered article HTML with its product box (or nothing). */
export async function renderProductBoxes(html: string): Promise<string> {
  const slugs = [...new Set(productSlugsIn(html))].slice(0, 12);
  if (!slugs.length) return html;
  const { results } = await db
    .prepare(
      `SELECT p.slug, p.title, p.image_url, p.highlights, b.name AS brand_name
       FROM products p LEFT JOIN brands b ON b.id = p.brand_id
       WHERE p.slug IN (${slugs.map(() => "?").join(", ")}) AND COALESCE(p.noindex, 0) NOT IN (1, '1')`,
    )
    .bind(...slugs)
    .all<BoxProduct>();
  const bySlug = new Map(results.map((p) => [p.slug, p]));

  // Track per-article rank (incrementing counter)
  let rank = 0;
  return html.replace(MARKER, (_, slug: string) => {
    const p = bySlug.get(slug.toLowerCase());
    if (!p) return "";
    rank += 1;
    return box(p, rank);
  });
}
