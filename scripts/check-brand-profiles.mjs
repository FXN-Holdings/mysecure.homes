#!/usr/bin/env node
/**
 * Checks src/data/brands/*.json: required parts, product slugs, writing rules, and (unless --offline) that every link
 * answers and every phone number and email address really is on the page given as its source.
 *
 *   node scripts/check-brand-profiles.mjs [--offline] [slug ...]
 *
 * "FAIL" must be fixed. "look" is for a person: many sites refuse scripts (403/429) or fill contacts in with JavaScript.
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";

const args = process.argv.slice(2);
const offline = args.includes("--offline");
const only = args.filter((a) => !a.startsWith("--"));
const dir = new URL("../src/data/brands/", import.meta.url);
const catalog = JSON.parse(readFileSync(new URL("../data/catalog.json", import.meta.url)));
const copy = JSON.parse(readFileSync(new URL("../src/data/brand-copy.json", import.meta.url)));
const brands = new Map(catalog.brands.map((b) => [b.slug, b]));
const slugs = only.length
  ? only
  : readdirSync(dir)
      .filter((f) => f.endsWith(".json"))
      .map((f) => f.slice(0, -5))
      .sort();

const TYPES = [
  "phone",
  "email",
  "chat",
  "form",
  "help",
  "address",
  "hours",
  "community",
  "marketplace",
];
const pages = new Map();
const load = (url) => {
  if (!pages.has(url))
    pages.set(
      url,
      fetch(url, {
        redirect: "follow",
        signal: AbortSignal.timeout(25000),
        headers: {
          "user-agent": "brand-profile-link-check/1.0",
          accept: "text/html,application/pdf,*/*",
        },
      }).then(
        async (r) => ({
          status: r.status,
          type: r.headers.get("content-type") ?? "",
          final: r.url,
          text: /html|json|text/.test(r.headers.get("content-type") ?? "") ? await r.text() : "",
        }),
        (e) => ({ status: 0, type: "", text: "", error: e.cause?.code ?? e.name }),
      ),
    );
  return pages.get(url);
};

let failed = 0;
async function check(slug) {
  const fail = [];
  const look = [];
  const file = new URL(`${slug}.json`, dir);
  if (!existsSync(file)) return report(slug, ["no file"], []);
  let p;
  try {
    p = JSON.parse(readFileSync(file));
  } catch (e) {
    return report(slug, [`not valid JSON: ${e.message}`], []);
  }
  const brand = brands.get(slug);
  if (!brand) fail.push("slug not in the catalogue");
  if (p.slug !== slug) fail.push("slug differs from the file name");
  if (!/^\d{4}-\d\d-\d\d$/.test(p.checked ?? "")) fail.push("checked must be YYYY-MM-DD");
  if (!["official", "marketplace", "closed"].includes(p.status)) fail.push("status");
  for (const k of ["intro", "aboutTitle", "contactTitle"])
    if (!p[k]?.trim()) fail.push(`${k} missing`);
  for (const k of ["about", "facts", "contacts", "manuals", "faqs", "sources"])
    if (!Array.isArray(p[k])) fail.push(`${k} must be a list`);
  if (fail.length) return report(slug, fail, look);
  if (!p.about.length) fail.push("about is empty");
  if (p.faqs.length < 2) fail.push("needs at least 2 faqs");
  if (!copy[slug] && !p.notes?.length)
    fail.push("no entry in brand-copy.json, so notes are required");
  const products = new Set(
    catalog.products.filter((x) => x.brand_id === brand?.id).map((x) => x.slug),
  );
  for (const m of p.manuals) {
    if (!["pdf", "page", "video"].includes(m.kind)) fail.push(`manual kind: ${m.title}`);
    if (m.product && !products.has(m.product))
      fail.push(`manual product slug unknown: ${m.product}`);
  }
  for (const c of p.contacts) {
    if (!TYPES.includes(c.type)) fail.push(`contact type ${c.type}`);
    if (["phone", "email", "address", "hours"].includes(c.type) && !c.source)
      fail.push(`no source: ${c.value}`);
  }
  for (const f of p.facts) if (!f.source) fail.push(`no source for fact: ${f.label}`);
  for (const m of p.milestones ?? []) if (!m.source) fail.push(`no source for ${m.year}`);
  const { sources: _s, ...prose } = p;
  const strings = JSON.stringify(prose, (k, v) =>
    ["url", "source", "product", "slug"].includes(k) ? undefined : v,
  );
  if (/[—–]/.test(strings)) fail.push("em or en dash in the text");
  const banned = strings.match(
    /\b(leading provider|cutting-edge|state-of-the-art|seamless(ly)?|robust|elevate|peace of mind|game.?changer|we (have )?tested|our tests|hands-on)\b/gi,
  );
  if (banned) fail.push(`wording: ${[...new Set(banned)].join(", ")}`);
  if (/\$\s?\d/.test(strings)) look.push("mentions a price");

  if (!offline) {
    const links = new Set();
    JSON.stringify(p, (k, v) => {
      if (["url", "source"].includes(k) && typeof v === "string") links.add(v);
      return v;
    });
    await Promise.all(
      [...links].map(async (url) => {
        if (/^(mailto|tel):/.test(url)) return;
        if (!/^https?:\/\//.test(url)) return fail.push(`bad link ${url}`);
        const r = await load(url);
        if ([404, 410].includes(r.status)) fail.push(`${r.status} ${url}`);
        else if (r.status !== 200) look.push(`${r.status || r.error} ${url}`);
      }),
    );
    for (const m of p.manuals.filter((m) => m.kind === "pdf")) {
      const r = await load(m.url);
      if (r.status === 200 && !/pdf|octet-stream/.test(r.type))
        fail.push(`not a PDF (${r.type}): ${m.url}`);
    }
    for (const c of p.contacts.filter((c) => ["phone", "email"].includes(c.type))) {
      const r = await load(c.source);
      if (r.status !== 200) continue;
      const found =
        c.type === "email"
          ? r.text.toLowerCase().includes(c.value.toLowerCase())
          : r.text.replace(/[^0-9a-z]/gi, "").includes(
              c.value
                .replace(/\(.*?[a-z].*?\)/gi, "")
                .replace(/\D/g, "")
                .slice(-10),
            );
      if (!found) look.push(`${c.value} not seen on ${c.source}`);
    }
  }
  report(slug, fail, look);
}
function report(slug, fail, look) {
  if (fail.length) failed++;
  if (!fail.length && !look.length) return console.log(`ok    ${slug}`);
  console.log(`${fail.length ? "FAIL " : "look "} ${slug}`);
  for (const f of fail) console.log(`        FAIL ${f}`);
  for (const l of look) console.log(`        look ${l}`);
}
const queue = [...slugs];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (queue.length) await check(queue.shift());
  }),
);
console.log(`${slugs.length} checked, ${failed} to fix`);
process.exit(failed ? 1 : 0);
