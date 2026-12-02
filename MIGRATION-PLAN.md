# mysecure.homes — FreshStore → self-hosted migration

**Analysis and migration plan.** Prepared 3 December 2026 from the live site at `https://mysecure.homes/` and the
FreshStore CSV export in this folder.

Every number below was measured, not estimated. Where something could not be verified it says so.

---

## 1. Verdict first

**The URL structure is simple, clean and entirely preservable.** Six URL shapes, 421 indexed URLs, flat hierarchies,
no query-string routing, no pagination in the sitemap. Keeping links identical is the *easy* part of this job.

**The hard part is that the export does not contain a working site.** It holds text and SEO metadata. It does not
hold images, prices, retailer offers or affiliate links — and on an affiliate storefront, those are the product page.

Two facts set the risk level:

| | |
|---|---|
| Indexed URLs to preserve | **421** |
| Recorded product page visits, all time | **4** (292 of 294 products have zero) |
| Unique visitors, Apr–Dec 2026 | 5,549 (~100–150/month) |

Organic traffic is close to zero. That is the most useful thing in this report: **the SEO risk of this migration is
low in practice.** You are protecting indexed URLs and future potential, not a traffic stream. That buys you freedom
to rebuild properly rather than racing to replicate FreshStore.

---

## 2. What mysecure.homes is today

| | |
|---|---|
| Platform | FreshStore (hosted) — Laravel + Livewire (`robots.txt` disallows `/livewire/*`) |
| CDN / edge | **BunnyCDN** (`server: BunnyCDN-FR1-1216`) with bot protection: a non-browser User-Agent gets `403`, rapid requests get `429` |
| Canonical host | **`https://mysecure.homes`** — apex, no `www` |
| Assets | **`cdn.freshstore.cloud`** (template, images) |
| Product images | **`m.media-amazon.com`** (hotlinked from Amazon) |
| Monetisation | Geniuslink (`geniuslinkcdn.com`) |
| Analytics | Matomo (export present) + `analytics.ahrefs.com` |
| Structured data | `Product`, `AggregateRating`, `AggregateOffer`, `Brand` |

### Canonicalisation rules to reproduce exactly

Verified by request:

- `http://mysecure.homes/` → **301** → `https://mysecure.homes/`
- `https://www.mysecure.homes/` → **301** → `https://mysecure.homes/`
- Canonical tag and `og:url` both emit the apex, **no trailing slash**: `https://mysecure.homes/products/<slug>`

**Not verified** (BunnyCDN returned `429` before these completed): trailing-slash handling (`/about/`), URL case
sensitivity (`/About`), and the 404 status code for an unknown path. Confirm these three against the live site before
cutover — each one is a redirect rule you must match.

---

## 3. The URL contract — 421 URLs, six shapes

From `sitemap.xml`, which is a `<sitemapindex>` with six children:

| Type | URLs | Pattern | Export CSV? |
|---|---:|---|---|
| Static pages | 11 | `/`, `/about`, … | ❌ **none** |
| Articles | 64 | `/articles/<slug>` | ✅ 64 records |
| Article categories | 16 | `/article-category/<slug>` | ❌ **none** |
| Product categories | 32 | `/categories/<slug>` | ✅ 32 records |
| Products | 293 | `/products/<slug>` | ✅ 294 records |
| Brands | 5 | `/brands/<slug>` | ✅ 107 records, **5 enabled** |
| **Total** | **421** | | |

The 11 static pages:

```
/            /about       /all-products   /articles     /brands      /categories
/contact     /newsletter  /search         /site-map     /special-offers
```

Note `/article-category/` is **singular** while `/articles/` and `/categories/` are plural. Inconsistent, but it is
what Google has indexed. Reproduce it exactly.

### Discrepancies found

1. **1 product is in the CSV but not the sitemap** — `/products/jemay-smoke-alarm-advanced-technology-test-button-bundle`.
   Decide whether it should be live.
2. **102 of 107 brands are disabled** (`enabled` blank). Only 5 are in the sitemap. The export carries all 107, so you
   have content for brand pages that were never published — an opportunity, not a problem.
3. **Timestamp-suffixed slugs** exist and are indexed:
   `/categories/home-assistants1718384389-6906`, `/article-category/alarm-systems1718377002-4902`,
   plus numeric suffixes like `/categories/smart-lighting-1`, `/categories/indoor-cameras-69`.
   These are FreshStore artefacts. **Keep them.** Cleaning them up means redirecting indexed URLs for cosmetic gain;
   see §7 for the decision.

### Internal links are safe

13 distinct internal links appear inside article content. **All 13 resolve to URLs in the sitemap.** No broken
internal links to fix.

---

## 4. What the export actually contains

| File | Records | Notes |
|---|---:|---|
| `articles-*.csv` | 64 | slug, title, content, meta\_\*, `published_at`, `store_url_full` |
| `products-*.csv` | 294 | 32 columns: slug, title, content, meta, review scores, author verdict/pros/cons, `ebay_search_term`, tags |
| `categories-*.csv` | 32 | `parent_id` hierarchy, `content_top`, `content_bottom`, meta |
| `brands-*.csv` | 107 | content, highlights, summary, meta |
| `analytics-*.csv` | 5,549 | Matomo visitor IDs, `first_seen`/`last_seen`. `visits_count` is **0 in every row** |
| `producton…csv` | 4 | **Not FreshStore.** This is an AtroPIM product-template CSV (columns `Channels`, `AI draft status`, `Site ID`). It does not belong to this export — ignore or remove it to avoid confusion |

Row counts are **record** counts. `wc -l` reports far more (e.g. 2,859 for articles) because `content` fields contain
embedded newlines. The real figures are above.

### What the export does NOT contain — the actual risk

| Missing | Evidence | Consequence |
|---|---|---|
| **Images** | 0 image columns, 0 image URLs in `products-*.csv`. Only 2 `<img>` tags in all 64 articles, both on `cdn.freshstore.cloud` | Every product page loses its imagery. `cdn.freshstore.cloud` dies with the FreshStore account |
| **Prices** | No price column anywhere | No price display |
| **Offers / retailers** | No offer or affiliate-URL column; only `ebay_search_term` | **Product pages stop being affiliate storefronts.** The `AggregateOffer` schema has no source |
| **Static page content** | No CSV | 11 pages must be rewritten, including `/about`, `/contact`, legal/policy text |
| **Article-category content** | No CSV | 16 pages must be reconstructed (titles/meta at minimum) |

FreshStore composed offers and images at runtime from Amazon/eBay integrations. None of that is in a CSV export,
**and it is not recoverable from these files.** Replacing it is the core engineering task — not the content.

---

## 5. Risks, ranked

1. **No product images (294 pages).** The highest-impact gap. Options: re-source from Amazon PA-API (needs
   qualifying sales), scrape and self-host (check each retailer's terms), or generate category-level placeholders.
   Hotlinking `m.media-amazon.com` without PA-API approval breaches the Associates Operating Agreement — the same
   problem already documented on bestlooking.skin. **Do not carry that pattern over.**
2. **No offers or prices.** Without a replacement feed, 293 product URLs become thin content pages. Google treats
   thin affiliate pages harshly, and 293 of them is most of the site.
3. **`cdn.freshstore.cloud` disappears at cutover.** Any surviving reference 404s. Audit before go-live.
4. **BunnyCDN bot protection masks testing.** `403` on non-browser UAs and `429` on bursts. Any crawl, link-check or
   uptime monitor needs a browser UA and rate limiting, or results will be wrong.
5. **27 URLs have no source data** (11 static + 16 article-category). They must be authored, not migrated.
6. **Low traffic cuts both ways.** It de-risks cutover, but it also means there is no baseline to detect a regression
   against. Capture Search Console data *before* you migrate (see §6, Phase 0).

---

## 6. Migration plan

### Phase 0 — Baseline, before changing anything

1. **Export Google Search Console**: indexed URL list, impressions and queries, 16 months. This is the only record of
   what Google knows, and the only way to prove the migration did no harm. The Matomo export cannot tell you this.
2. **Archive the live site** with `scrape-freshstore.mjs --run --images` (in this folder). It captures raw HTML,
   extracted metadata, JSON-LD (where the prices and `AggregateOffer` data live), breadcrumbs (your missing
   product→category mapping) and every image. This is the only source for images, offers and the 27 pages with no CSV
   data. `build-theme-content.mjs` then turns the archive plus the CSVs into theme-ready
   `src/content/posts/<slug>/{index.md,cover.jpg}`.
   **The theme cannot build without this**: its Zod schema requires a cover image on every post.
3. **Snapshot the 421 URLs** with status, title, meta description, canonical and `h1` — the before side of your diff.
4. Confirm the three unverified canonicalisation behaviours in §2.

**Do not skip step 2.** It is the only way to recover the images and static-page copy the export omits, and it stops
being possible the moment the FreshStore account lapses.

### Phase 1 — Stack (decided)

| Layer | Choice |
|---|---|
| Framework | **Astro 7** + **Tailwind 4** — the `semnal` theme from `FXN-Holdings/XOCO-Themes`, cloned at `/opt/projects/xoco-themes/themes/semnal` |
| Output | Static (`dist/`) — no adapter, no Node service, no port |
| Hosting | **Cloudflare Pages** (the theme ships `wrangler.jsonc` already) |
| Images | **Cloudflare R2** behind `media.mysecure.homes` |
| Product data | **AtroPIM** (`pim.fxnstudio.com`) exported to JSON at build time |
| Forms | Pages Function + Resend |
| Redirects | `public/_redirects`, generated — see the limits warning below |

Astro static output on Pages is simpler than the sibling Next.js sites: nothing to restart, nothing to roll back, no
`:300x` port to allocate. The theme already provides search, RSS, sitemap and a 404.

**Reuse, do not rewrite.** `/opt/sites/cloudflare-pages/nxtsmarthome.com.au/scripts/` already has
`gen-redirects.mjs`, `r2-media.mjs`, `image-sizes.mjs` and `build-search-index.mjs`, all proven on a Pages + R2 site.

**⚠️ Cloudflare Pages redirect limits.** `_redirects` allows **2,100 static rules but only 100 containing a splat**,
and rules past a limit are **silently dropped**. This site needs ~396 redirects (293 products + 103 empty brands),
emitted as ~790 static rules because the prior setup writes one with and one without the trailing slash. That fits —
but only while they stay static. Keep splats for media alone, put every static rule first (as
`nxtsmarthome.com.au` already does: 732 static, then 5 splat), and check the parsed count after each deploy.
A truncated redirect file is the easiest way to lose exactly the SEO value this migration exists to protect.

Full detail, including the route renames the theme needs and the content-schema blockers, is in
`CONTENT-AND-TAXONOMY-PLAN.md` §2.

### Phase 2 — Model and import

1. AtroPIM: a `mysecure.homes` channel; import the 294 products, 32 categories, 107 brands.
2. Articles stay as Markdown files in the repo (the pattern both sibling sites use).
3. **Preserve `slug` verbatim** on every record. The slug *is* the URL contract.
4. Carry `meta_title` / `meta_description` across as-is — they are already written and indexed.
5. Keep `review_score`, `review_quantity`, `author_rating`, `author_verdict`, `author_pros`, `author_cons`. This is
   genuine editorial content and the only thing differentiating these product pages.

### Phase 3 — Routes

Six route shapes, matching §3 exactly:

```
/                                 /articles/[slug]
/about /contact /newsletter       /article-category/[slug]
/search /site-map                 /categories/[slug]
/all-products /articles           /products/[slug]
/brands /categories               /brands/[slug]
/special-offers
```

Enforce: apex host, HTTPS, **no trailing slash**, and the `www`→apex and `http`→`https` 301s.

### Phase 4 — Verify before cutover

Run the Phase 0 snapshot against the new build and diff. Required result: **421/421 return 200** at the identical
path, with canonical tags matching. Anything that cannot be reproduced gets a **301 to the closest live equivalent** —
never a 404, never a soft-404 to the homepage.

### Phase 5 — Cutover

1. Deploy and verify locally on its port first.
2. Deploy to Cloudflare Pages, verify on the `*.pages.dev` preview URL, then attach the custom domain.
   BunnyCDN drops out of the picture: Cloudflare becomes both DNS and CDN. Keep the R2 custom domain
   (`media.mysecure.homes`) warm before cutover so no image 404s on day one.
3. Submit the new `sitemap.xml` in Search Console and watch Coverage for two weeks.
4. Keep the FreshStore account alive for at least 30 days as a rollback path.

---

## 6a. DNS — FreshStore runs the whole zone, and email rides on it

**FreshStore is the authoritative nameserver**, not just a record editor:

```
NS   ns1.freshstore.app.   ns2.freshstore.app.
```

So moving to Cloudflare Pages is not "re-point the A record". It is **moving the entire zone**, and every record has
to be recreated at Cloudflare before the nameservers change, or things that have nothing to do with the website
break.

### The live zone, 3 December 2026

| Type | Value | Why it matters |
|---|---|---|
| `A` | `79.127.134.225` | The edge. **Note:** the FreshStore panel shows `35.211.183.114` for `@` — the published zone serves a different address, so the panel is showing the origin, not what resolves. Confirm which before relying on either |
| `AAAA` | `2400:52e0:1e02::1074:1` | **Not shown in the admin panel at all.** Drop it and IPv6 visitors fail |
| `A` (www) | `143.244.56.53` | A separate address from the apex |
| `MX` | `0 mx1.efwd.spaceship.net` · `0 mx2.efwd.spaceship.net` | **Email.** The panel showed only `mx1`; there are two |
| `TXT` | `v=spf1 include:spf.efwd.spaceship.net ~all` | **Email.** Without it, outbound mail starts failing SPF |
| `TXT` ×3 | `google-site-verification=xRJXRFzl…` / `FuT9DbWyVlqtzj…` / `avA5fCtaFMcHuu8…` | **Search Console.** Lose these and you lose verification — and with it the indexing data this migration is judged on |
| `TXT` | `admitad-verification: 8676c50a62` | Affiliate network verification |

### Two risks the website plan did not cover

1. **Email is on this domain and is not part of the website.** Mail forwards through Spaceship
   (`efwd.spaceship.net`). If the zone moves without the two MX records and the SPF record, **mail stops** — and
   nobody notices until someone reports a bounce. Recreate MX and SPF *first*, verify mail flows, then move anything
   else.
2. **The admin panel is not a reliable inventory.** It omitted the `AAAA` record and the second `MX`, and it shows an
   `@` address that differs from what actually resolves. Build the new zone from a **`dig` of the live domain**, not
   from the panel. The table above is that dig.

### Order of operations

1. Create the zone in Cloudflare and enter **every** record above — email first.
2. Lower TTLs on the records you intend to change (the panel shows `Auto` and 5 minutes/1 hour) and wait out the old
   TTL **before** cutover, so a mistake is minutes to undo rather than hours.
3. Deploy to Pages and verify on the `*.pages.dev` URL — no DNS involved.
4. Change the nameservers at the registrar from `ns1/ns2.freshstore.app` to Cloudflare's.
5. Attach the custom domain to the Pages project; let Cloudflare issue the certificate.
6. **Verify in this order: email, then Search Console, then the site.** The site is the part you will notice
   immediately; the other two fail silently.
7. Keep the FreshStore account alive for the rollback window — but note that once the nameservers move, rolling back
   means moving them back, which is hours, not minutes.

**Do this after the archive, not before.** Moving DNS is the point of no return for `cdn.freshstore.cloud` and the
live pages.

## 7. Decisions needed from you

1. **Images.** Re-source, self-host, or launch without? This is the biggest single call and it gates Phase 2.
2. **Offers and prices.** Is mysecure.homes still an affiliate storefront? If yes, which network, and where does the
   product feed come from? If no, the 293 product pages need a different purpose.
3. **Ugly slugs.** Keep `home-assistants1718384389-6906` as-is (safe, recommended), or clean the slugs and 301 the old
   ones (better long-term, small risk, only worth it given how little traffic exists)?
4. **The 102 disabled brands.** Publish them (107 new pages with existing content) or keep them hidden?
5. **The 1 product** in the CSV but not the sitemap — live or not?
6. **BunnyCDN** — keep or drop?

---

## 8. What I verified, and how

- URL inventory: `sitemap.xml` → 6 child sitemaps, all fetched and parsed → 421 `<loc>` entries.
- Patterns cross-checked against `store_url_full` in all four content CSVs; counts reconciled per type.
- Canonicalisation: direct requests with redirects disabled, reading `Location` headers.
- Page structure: full HTML of `/products/kasa-smart-plug-hs103p4-wi-fi-outlet` (296,818 bytes) — canonical, `og:url`,
  schema types, and every external host it loads.
- Asset hosts: regex over that HTML plus all four CSVs.
- Internal links: 13 distinct extracted from article content, each checked against the 421-URL set.
- Traffic: `analytics_visits` per product, plus the Matomo visitor export.

**Caveats.** Record counts come from parsing CSVs properly (embedded newlines make `wc -l` misleading). Three
canonicalisation behaviours remain unverified because of BunnyCDN rate limiting — listed in §2. Traffic figures come
from FreshStore's own Matomo data; Search Console may show more, which is why Phase 0 step 1 exists.
