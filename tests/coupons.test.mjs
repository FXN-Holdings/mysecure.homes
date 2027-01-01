import assert from "node:assert/strict";
import test from "node:test";
import { couponsFor, pickCoupons } from "../src/lib/coupon-rules.ts";

const now = new Date("2027-01-01T00:00:00Z");
const offer = (o) => ({
  id: 1,
  network: "takedeals",
  title: "$10 off Home purchases $50+",
  code: "HOME10",
  url: "https://tr.example.com/x",
  landingUrl: "https://kohls.com",
  countries: "US",
  startsAt: null,
  endsAt: "2027-01-05T00:00:00Z",
  ...o,
});
const shown = (...list) => pickCoupons(list.map(offer), now);

test("shows a current US offer of a known store", () => {
  assert.deepEqual(shown({}), [
    {
      id: "1",
      store: "Kohl's",
      title: "$10 off Home purchases $50+",
      code: "HOME10",
      url: "https://tr.example.com/x",
      endsAt: "2027-01-05T00:00:00Z",
      group: "home",
      pageOnly: false,
    },
  ]);
});

test("leaves out ended, foreign, unrelated and unusable offers", () => {
  for (const o of [
    { endsAt: "2026-12-31T00:00:00Z" },
    { startsAt: "2027-02-01T00:00:00Z" },
    { countries: "GB,AU" },
    { landingUrl: "https://airportparkingreservations.com" },
    { title: "$10 off Toys purchase $50+" },
    { title: "Black Friday Deals" },
    { title: "HOME10" },
    { title: "" },
    { url: "javascript:alert(1)" },
  ])
    assert.deepEqual(shown(o), [], JSON.stringify(o));
});

test("puts codes first and shows the same offer once", () => {
  const list = shown({ id: 1, code: null, title: "Free delivery" }, { id: 2 }, { id: 3 });
  assert.deepEqual(
    list.map((c) => c.id),
    ["2", "1"],
  );
});

test("matches a product by store or brand, whatever the capitals", () => {
  const list = shown({}, { landingUrl: "https://reolink.com", code: "X", title: "Sitewide" });
  assert.deepEqual(
    couponsFor(list, ["REOLINK", null]).map((c) => c.store),
    ["Reolink"],
  );
  assert.deepEqual(couponsFor(list, [undefined, "Amazon"]), []);
});

test("takes codes from every network, in our own words, and keeps narrow ones off product pages", () => {
  const list = shown(
    {
      network: "direct",
      landingUrl: "https://whirlpool.com",
      code: "SAVE10",
      title: "Get 10% off on water filter single purchases with coupon SAVE10",
    },
    {
      network: "admitad",
      landingUrl: "https://www.tp-link.com/",
      code: "AMY10OFF",
      title: "AMY10OFF - 10% Off Storewide",
      countries: null,
    },
  );
  assert.deepEqual(
    list.map((c) => [c.store, c.title, c.group]),
    [
      ["TP-Link", "10% off across the store", "smart"],
      ["Whirlpool", "10% off a single water filter purchase", "home"],
    ],
  );
  assert.deepEqual(
    couponsFor(list, ["Whirlpool", "TP-Link"]).map((c) => c.store),
    ["TP-Link"],
  );
});

test("a store that sends many codes shows four, or only the ones in our own words", () => {
  const sent = (...codes) =>
    shown(
      ...codes.map((code) => ({
        network: "direct",
        landingUrl: "https://hernest.com",
        code,
        title: `15% off with ${code}`,
      })),
    ).map((c) => c.code);
  assert.equal(sent("A1", "B2", "C3", "D4", "E5").length, 4);
  assert.deepEqual(sent("A1", "B2", "CPF15"), ["CPF15"]);
});
