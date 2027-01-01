/**
 * Which price counts for a product at a store, in SQL. The same rules as the store list on a product page: in `offers`
 * only Amazon's own price counts, and a store link's own price comes first and lasts 30 days.
 */
export const STORE_PRICES = `
    SELECT o.product_id, o.retailer, CASE WHEN o.retailer = 'Amazon' AND l.price IS NULL THEN o.price END AS price
    FROM offers o
    LEFT JOIN direct_links l ON l.product_id = o.product_id AND l.retailer = o.retailer
      AND l.checked_at >= date('now', '-30 days')
    WHERE o.in_stock = 1
    UNION ALL
    SELECT product_id, retailer, price FROM direct_links
    WHERE price IS NULL OR checked_at >= date('now', '-30 days')`;

/** Lowest price and number of stores per product. */
export const STORE_SUMMARY = `
  SELECT product_id, MIN(price) AS price, COUNT(DISTINCT retailer) AS stores
  FROM (${STORE_PRICES})
  GROUP BY product_id`;

export interface PricedProduct {
  slug: string;
  title: string;
  /** A store with a current offer, and its price. */
  store: string;
  price: number;
  /** The lowest price on the product's page, and the store that has it. */
  lowest: number;
  lowestStore: string;
}

/**
 * Products with a price at one of these stores, beside the lowest price we have for them. Half the rows, when there are
 * enough, go to products that are cheaper somewhere else. The stores that are the cheapest come first, then the smallest
 * difference; no store takes more than `perStore` rows of either kind.
 */
export function compareAtStores(
  rows: { slug: string; title: string; retailer: string; price: number }[],
  stores: Iterable<string>,
  { perStore = 3, max = 12 } = {},
): PricedProduct[] {
  const wanted = new Set(stores);
  const used = new Map<string, number>();
  const seen = new Set<string>();
  const picked = [...Map.groupBy(rows, (r) => r.slug).values()]
    .flatMap((group) => {
      // Nothing to compare when only one store has a price.
      if (new Set(group.map((r) => r.retailer)).size < 2) return [];
      const best = group.reduce((a, b) => (b.price < a.price ? b : a));
      return group
        .filter((r) => wanted.has(r.retailer))
        .map((r) => ({
          slug: r.slug,
          title: r.title,
          store: r.retailer,
          price: r.price,
          lowest: best.price,
          // On a tie the store with the offer is as cheap as any.
          lowestStore: r.price <= best.price ? r.retailer : best.retailer,
        }));
    })
    .sort((a, b) => a.price - a.lowest - (b.price - b.lowest) || a.title.localeCompare(b.title))
    .filter((r) => {
      const kind = `${r.store}|${r.price <= r.lowest}`;
      const n = used.get(kind) ?? 0;
      if (seen.has(r.slug) || n >= perStore) return false;
      seen.add(r.slug);
      used.set(kind, n + 1);
      return true;
    });
  const cheapest = picked.filter((r) => r.price <= r.lowest);
  const dearer = picked.filter((r) => r.price > r.lowest);
  const first = cheapest.slice(0, Math.max(Math.ceil(max / 2), max - dearer.length));
  return [...first, ...dearer.slice(0, max - first.length)];
}
