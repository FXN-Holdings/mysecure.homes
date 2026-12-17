import assert from "node:assert/strict";
import { test } from "node:test";
import { adPositions, insertArticleAds } from "../src/lib/article-ads.ts";

const p = (n) => `<p>${"word ".repeat(n).trim()}</p>`;
const h2 = (title) => `<h2 id="x">${title}</h2>`;
const box = `<aside class="product-box" data-rank="1"><p>Buy it</p></aside>`;
const AD = "[AD]";

test("ads sit directly before a heading, never inside the opening", () => {
  const rest = p(50) + h2("One") + p(200) + h2("Two") + p(500) + h2("Three") + p(300);
  const out = insertArticleAds(p(50), rest, AD);
  assert.equal(out.split(AD).length - 1, 2);
  assert.ok(out.includes(`${AD}${h2("Two")}`));
  assert.ok(out.includes(`${AD}${h2("Three")}`));
  assert.ok(!out.includes(`${AD}${h2("One")}`));
  assert.equal(out.replaceAll(AD, ""), rest);
});

test("no ad at or after the FAQ and resources", () => {
  const rest = p(100) + h2("One") + p(50) + h2("FAQs") + "<h3>Q</h3>" + p(500) + h2("Last") + p(500);
  assert.deepEqual(adPositions(p(20), rest), []);
  const resources = p(400) + h2("Useful resources") + p(300);
  assert.deepEqual(adPositions(p(20), resources), []);
});

test("no ad beside a product box", () => {
  const after = p(300) + box + h2("One") + p(200) + h2("Two") + p(100);
  assert.ok(!insertArticleAds("", after, AD).includes(`${AD}${h2("One")}`));
  const before = p(300) + h2("One") + p(10) + box + p(200);
  assert.deepEqual(adPositions("", before), []);
});

test("no ad inside a container", () => {
  assert.deepEqual(adPositions("", `<div>${p(300)}${h2("One")}${p(100)}${h2("Two")}${p(100)}</div>`), []);
});

test("at most four ads, at least 350 words apart", () => {
  const rest = Array.from({ length: 30 }, (_, i) => h2(`S${i}`) + p(150)).join("");
  const at = adPositions("", rest);
  assert.equal(at.length, 4);
  at.slice(1).forEach((pos, i) => {
    assert.ok(rest.slice(at[i], pos).split(/word/).length - 1 >= 350);
  });
});

test("no ad between pros and cons, or in a run of steps", () => {
  const h3 = (title) => `<h3>${title}</h3>`;
  assert.deepEqual(adPositions("", h3("Pros") + p(300) + h3("Cons") + p(100)), []);
  assert.deepEqual(adPositions("", h3("Step 1: Plan") + p(300) + h3("Step 2: Fit") + p(100)), []);
});
