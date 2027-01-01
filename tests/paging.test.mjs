import assert from "node:assert/strict";
import { test } from "node:test";
import { laterPages, pageCount, pageLimit, PAGE_SIZE } from "../src/lib/paging.ts";

test("a short last page joins the page before", () => {
  assert.deepEqual([0, 1, 20, 21, 28, 29, 40, 48, 49, 143].map(pageCount), [0, 1, 1, 1, 1, 2, 2, 2, 3, 7]);
  assert.deepEqual(laterPages(28), []);
  assert.deepEqual(laterPages(59), [2, 3]);
});

test("the pages show every product exactly once", () => {
  for (let total = 1; total <= 500; total++) {
    let shown = 0;
    for (let page = 1; page <= pageCount(total); page++) {
      assert.equal(shown, (page - 1) * PAGE_SIZE);
      const size = Math.min(pageLimit(page, total), total - shown);
      assert(size > 8 || page === 1, `${total} products, page ${page}: ${size}`);
      shown += size;
    }
    assert.equal(shown, total);
  }
});
