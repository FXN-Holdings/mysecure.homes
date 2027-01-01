import assert from "node:assert/strict";
import test from "node:test";
import { compareAtStores } from "../src/lib/store-prices.ts";

const row = (slug, retailer, price) => ({ slug, title: slug, retailer, price });

test("compares a store with an offer to the lowest price, cheapest store first", () => {
  const list = compareAtStores(
    [
      row("a", "Target", 50),
      row("a", "eBay", 40),
      row("b", "Target", 30),
      row("b", "eBay", 35),
      row("c", "Target", 9),
      row("d", "eBay", 1),
      row("d", "Walmart", 2),
    ],
    ["Target"],
  );
  assert.deepEqual(
    list.map((r) => [r.slug, r.price, r.lowest, r.lowestStore]),
    [
      ["b", 30, 30, "Target"],
      ["a", 50, 40, "eBay"],
    ],
  );
});

test("shows a product once and limits each store", () => {
  const rows = ["a", "b", "c"].flatMap((s) => [
    row(s, "Target", 10),
    row(s, "Kohl's", 11),
    row(s, "eBay", 12),
  ]);
  const list = compareAtStores(rows, ["Target", "Kohl's"], { perStore: 2 });
  assert.equal(new Set(list.map((r) => r.slug)).size, list.length);
  assert.ok(list.filter((r) => r.store === "Target").length <= 2);
});
