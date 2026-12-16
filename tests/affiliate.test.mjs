import assert from "node:assert/strict";
import test from "node:test";
import { excludeFromSovrn } from "../src/lib/affiliate.ts";

test("leaves other retailers eligible for Sovrn", () => {
  assert.equal(excludeFromSovrn("Target", "https://www.target.com/p/item?q=amazon"), false);
  assert.equal(excludeFromSovrn("New store", "https://example.org/shop"), false);
});

test("protects existing programs by retailer and domain independently", () => {
  for (const [name, host] of [
    ["Amazon", "www.amazon.com"],
    ["eBay", "www.ebay.com"],
    ["Walmart", "goto.walmart.com"],
  ]) {
    assert.equal(excludeFromSovrn("Other", "https://" + host + "/item?tag=original"), true);
    assert.equal(excludeFromSovrn(name, "https://example.org"), true);
  }
});
