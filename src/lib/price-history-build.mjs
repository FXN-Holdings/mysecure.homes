// @ts-check
// Accumulate approved live prices for the chart bundled by Astro.
// - A point is the lowest price listed on a day that a store price was really checked (`checked_at`), not the commit day.
// - Amazon is left out: its affiliate terms restrict showing price history, and the price check never updates its prices.
import { existsSync, readFileSync } from "node:fs";

/** @typedef {{ date: string, price: number, store: string }} PricePoint */
/** @typedef {{ product_id: number, retailer: string, price: number | null, checked_at: string }} Link */

const DAYS = 90;
const DAY = 864e5;
// Past prices that came from a wrong store link: product slug -> last day to leave out of the chart.
/** @type {Record<string, string>} */
const WRONG_UNTIL = {
  // eBay links to the smaller 3.95-inch NSPanel Pro and to a 2-pack, removed 17 Dec 2026.
  "sonoff-nspanel-pro-120-smart-home-control": "2026-12-17",
};

/** @param {URL} root @returns {Record<string, PricePoint[]>} product slug -> points, oldest first */
export function buildPriceHistory(root) {
  const history = new URL("data/catalog.live.json.history", root);
  /** @type {Record<string, PricePoint[]>} */
  const previous = existsSync(history) ? JSON.parse(readFileSync(history, "utf8")) : {};
  const bySlug = new Map(
    Object.entries(previous).map(([slug, points]) => [
      slug,
      new Map(points.map((p) => [p.date, p])),
    ]),
  );
  /** @param {string} text */
  const add = (text) => {
    /** @type {{ products: { id: number, slug: string }[], direct_links: Link[] }} */
    const { products, direct_links } = JSON.parse(text);
    const slugs = new Map(products.map((p) => [p.id, p.slug]));
    /** @type {Map<string, Link[]>} */
    const groups = new Map();
    for (const link of direct_links) {
      const slug = slugs.get(link.product_id);
      if (!slug || !link.price || link.retailer === "Amazon") continue;
      if (link.checked_at <= (WRONG_UNTIL[slug] ?? "")) continue;
      groups.set(slug, [...(groups.get(slug) ?? []), link]);
    }
    for (const [slug, links] of groups) {
      const date =
        links
          .map((l) => l.checked_at)
          .sort()
          .at(-1) ?? "";
      // The product page also drops prices after 30 days.
      const low = links
        .filter((l) => Date.parse(date) - Date.parse(l.checked_at) <= 30 * DAY)
        .sort((a, b) => Number(a.price) - Number(b.price))[0];
      const days = bySlug.get(slug) ?? new Map();
      days.set(date, { date, price: low.price, store: low.retailer });
      bySlug.set(slug, days);
    }
  };
  const live = new URL("data/catalog.live.json", root);
  add(readFileSync(existsSync(live) ? live : new URL("data/catalog.json", root), "utf8"));

  const since = new Date(Date.now() - DAYS * DAY).toISOString().slice(0, 10);
  return Object.fromEntries(
    [...bySlug].map(([slug, days]) => [
      slug,
      [...days.values()]
        .filter((p) => p.date >= since)
        .sort((a, b) => a.date.localeCompare(b.date)),
    ]),
  );
}

/** `import history from "virtual:price-history"`. @returns {import("vite").Plugin} */
export const priceHistoryPlugin = () => ({
  name: "price-history",
  resolveId: (id) => (id === "virtual:price-history" ? `\0${id}` : undefined),
  load: (id) =>
    id === "\0virtual:price-history"
      ? `export default ${JSON.stringify(buildPriceHistory(new URL("../../", import.meta.url)))}`
      : undefined,
});
