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

test("US eBay promotions are tracked, per listing and restricted to the coupons page", () => {
  const item = "https://www.ebay.com/itm/123";
  const row = {
    network: "ebay",
    title: "Smart lock — 10% off",
    url: item + "?campid=987",
    landingUrl: item,
    description: "https://pages.ebay.com/buyer_coupons/example/",
    lastSeenAt: "2026-12-31T23:59:00Z",
  };
  const [c] = shown(row, row);
  assert.equal(shown(row, row).length, 1);
  assert.equal(c.url, row.url);
  assert.equal(c.termsUrl, row.description);
  assert.equal(c.endsAt, null);
  assert.equal(c.checkedAt, row.lastSeenAt);
  assert.deepEqual(couponsFor([c], ["eBay"]), []);
  assert.equal(shown({ ...row, code: null, description: null })[0].code, null);
  for (const bad of [
    { countries: "AU" },
    { url: item },
    { url: item + "4?campid=987" },
    { description: "https://other.example/" },
    { endsAt: "2026-12-31" },
    { lastSeenAt: null },
  ])
    assert.equal(shown({ ...row, ...bad }).length, 0);
});

test("eBay shows the larger discount for each device type", () => {
  const listing = (id, name, percent) =>
    offer({
      id,
      network: "ebay",
      title: name + " — $25 (" + percent + "% below list price of $50)",
      code: null,
      landingUrl: "https://www.ebay.com/itm/" + id,
      url: "https://www.ebay.com/itm/" + id + "?campid=987",
      lastSeenAt: "2026-12-31T23:59:00Z",
    });
  const rows = shown(
    listing(1, "Smart bulb", 15),
    listing(2, "Smart bulb", 50),
    listing(3, "Doorbell", 20),
  );
  assert.deepEqual(
    rows.map((x) => x.id),
    ["2", "3"],
  );
});

test("the big stores' daily deals: all codes, the largest savings, and no groceries or toys", () => {
  const deal = (id, host, title, o = {}) => ({
    id,
    network: "zenrows",
    title,
    code: null,
    url: `https://www.${host}/p/${id}`,
    landingUrl: `https://www.${host}/p/${id}`,
    lastSeenAt: "2026-12-31T23:00:00Z",
    ...o,
  });
  const rows = shown(
    deal(1, "newegg.com", "Air Fryer — $13.00 off with code at checkout", { code: "SSF1" }),
    ...[500, 900, 600, 700, 800, 650, 950].map((price, i) =>
      deal(10 + i, "dell.com", `Laptop ${i} — $${price}.00 (Dell estimated value $1000.00)`),
    ),
    deal(30, "walmart.com", "Whole Kernel Corn, 15.25 oz — $0.69 (was $0.82)"),
    deal(31, "walmart.com", "Easy Bake Ultimate Oven, Ages 8 and Up — $44.97 (was $49.97)"),
    deal(32, "walmart.com", 'VIZIO 50" Smart TV — $187.00 (was $298.00)'),
    { id: 40 },
  );
  assert.deepEqual(
    rows.map((c) => c.id),
    ["40", "1", "10", "12", "15", "13", "14", "11", "32"],
  );
  assert.deepEqual([rows[1].endsAt, rows[1].checkedAt], [null, "2026-12-31T23:00:00Z"]);
  assert.deepEqual(couponsFor(rows, ["Newegg", "Dell", "Walmart"]), []);
  const long = shown(deal(50, "adorama.com", `${"Camera lens ".repeat(20)}— $5.00 (was $9.00)`));
  assert.match(long[0].title, /^.{60,90}… — \$5\.00 \(was \$9\.00\)$/);
  for (const bad of [
    { countries: "AU" },
    { endsAt: "2026-12-31" },
    { lastSeenAt: null },
    { url: "https://other.example/1" },
  ])
    assert.equal(shown(deal(60, "dell.com", "Laptop — $5.00 (was $9.00)", bad)).length, 0);
});
