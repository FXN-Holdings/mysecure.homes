# mysecure.homes — folder structure, quality-first page plan, and taxonomy review

Companion to `MIGRATION-PLAN.md`. Covers three questions: how to lay the project out, which pages are actually worth
building, and what is wrong with the current 32 categories.

All figures measured from the export in this folder on 3 December 2026.

---

## 1. Content quality, measured

This is the number that should drive every decision below — body words per record, parsed properly (not `wc -l`):

| Type | Records | Median words | Distribution |
|---|---:|---:|---|
| **Articles** | 64 | **880** | 48 at 500–999, 12 at 1000+, 4 at 200–499 |
| Categories | 32 | 322 | 31 at 200–499, 1 thin |
| Products | 294 | 293 | **84 under 200**, 207 at 200–499, only 3 at 500+ |
| **Brands** | 107 | **0** | **103 completely empty**, 4 have any text |

Read plainly: **the articles are the asset.** The categories are serviceable. The products are uniformly short
template copy — and they have no images, no prices and no offers (see `MIGRATION-PLAN.md` §4). The brands are empty.

---

## 2. Folder structure — the semnal Astro theme

**Stack decided:** the [`semnal`](https://github.com/FXN-Holdings/XOCO-Themes/tree/main/themes/semnal) theme —
**Astro 7 + Tailwind 4**, already cloned at `/opt/projects/xoco-themes/themes/semnal`. Hosting on **Cloudflare Pages**,
images in **R2**, product data from **AtroPIM**.

Astro builds static output (`astro.config.mjs` has no adapter and no `output: "server"`), which is exactly what Pages
wants. The theme even ships `wrangler.jsonc` pointing at `./dist` — keep it.

```
mysecure.homes/
├── astro.config.mjs               site: https://mysecure.homes · sitemap · tailwind via vite
├── wrangler.jsonc                 Pages deploy, assets ./dist
├── src/
│   ├── config/
│   │   ├── site.ts                name, url, nav
│   │   ├── categories.ts          ← REPLACE the theme's 6 tech placeholders with the 16 hubs
│   │   └── authors.ts             ← the byline the theme requires (see §2.3)
│   ├── content.config.ts          Zod schemas — posts, plus new product/category collections
│   ├── content/
│   │   ├── posts/<slug>/          index.md + cover.jpg  (folder per post, co-located image)
│   │   ├── topics/<slug>.md       the 16 hub intros
│   │   └── pages/<slug>.md        about, contact, policy copy
│   ├── data/                      ← generated, never hand-edited
│   │   ├── products.json          from AtroPIM
│   │   ├── categories.json        from AtroPIM
│   │   └── brands.json            from AtroPIM
│   ├── pages/                     ← routes; see the rename table in §2.2
│   ├── layouts/BaseLayout.astro
│   ├── components/                PostCard, BuyButton, PromoBanner, NewsletterSignup, ShareSheet …
│   ├── lib/posts.ts
│   ├── icons/phosphor/
│   └── styles/
├── public/
│   ├── _redirects                 ← generated; the 421-URL contract (§2.4)
│   ├── _headers
│   └── robots.txt
└── scripts/                       ported from nxtsmarthome.com.au (§2.5)
```

### 2.1 What the theme already gives you

`/`, `/about`, `/contact`, `/privacy`, `/search` + `/search-index.json`, `/rss.xml`, `/robots.txt`, `/404`,
`/all-news/[...page]`, `/post/[slug]`, `/category/[category]`, `/tag/[tag]`, `/author/[author]`, `/authors`.

So search, RSS and sitemap are solved — drop Pagefind and `gray-matter` from the earlier plan; content collections
replace both.

### 2.2 Route renames — required to keep the indexed URLs

The theme is a news theme. Its paths do not match what Google has indexed, and the commercial half does not exist.

| Your indexed URL | Theme route | Action |
|---|---|---|
| `/articles/<slug>` ×64 | `src/pages/post/[slug].astro` | **rename dir** `post` → `articles` |
| `/articles` | `src/pages/all-news/[...page].astro` | **rename dir** `all-news` → `articles` |
| `/article-category/<slug>` ×16 | `src/pages/category/[category].astro` | **rename dir** `category` → `article-category` |
| `/`, `/about`, `/contact`, `/search` | exist | restyle only |
| `/categories/<slug>` ×32 | — | **build** |
| `/categories` | — | **build** |
| `/products/<slug>` ×293 | — | **build** (only if publishing — see §3) |
| `/all-products` | — | **build** |
| `/brands`, `/brands/<slug>` | — | **build** |
| `/newsletter`, `/site-map`, `/special-offers` | — | **build** |

`/tag/<tag>`, `/author/<x>`, `/authors` and `/privacy` are **extra** routes that create URLs not in the 421. Additive
and harmless, but decide deliberately whether they enter the sitemap.

### 2.3 ⚠️ The content schema will fail the build

`src/content.config.ts` validates with Zod, so a missing field is a **build failure**, not a warning:

```ts
title, excerpt, category: z.enum(categories), date,
author: { name, role },                                  // required
cover:  { src: image(), alt, creditName, creditUrl: z.url() }   // required
```

Against the export:

| Required | Source | Status |
|---|---|---|
| `title`, `date` | `title`, `published_at` | ✅ |
| `excerpt` | `subtitle` → `meta_description` → first sentence | ✅ |
| `category` | derived from archived hub pages — the only place it exists | ⚠️ needs the archive |
| **`author.name` / `.role`** | **no author column anywhere** | ❌ **blocker** |
| **`cover.src`** | **no images in the export** | ❌ **blocker** |

**No post compiles without a cover image and a byline.** That makes the archiver mandatory, not optional, and the
byline a decision you must make. A real named author is also an E-E-A-T requirement for a home-security site, which
Google treats as YMYL.

`build-theme-content.mjs` enforces this rather than papering over it — it refuses to write an incomplete post and
lists it in `theme-content/NEEDS-ATTENTION.md`. A substituted placeholder cover would publish a visibly broken page;
an invented author would be a fabricated credential.

### 2.4 Cloudflare Pages `_redirects` — the limit that bites

Pages reads `public/_redirects`, and the limits are **2,100 static rules and only 100 with a splat (`*`)**. Rules past
a limit are **silently dropped** — you get no error, just redirects that quietly stop working.

Your `nxtsmarthome.com.au` setup already does this correctly, which is the pattern to copy:

```
732 static rules first   →   then 5 splat rules last
```

Sizing for this site: ~396 URLs to redirect (293 products + 103 empty brands), and the prior setup emits **two rules
per URL** (with and without the trailing slash) — so roughly **790 static rules**. Comfortably under 2,100, but only
if they stay static. Keep splats for media only, e.g.

```
/media/* https://media.mysecure.homes/:splat 301
```

Verify the parsed rule count after every deploy. A silently truncated redirect file is the single easiest way to lose
the SEO value this whole migration is protecting.

### 2.5 Scripts to port, not write

From `/opt/sites/cloudflare-pages/nxtsmarthome.com.au/scripts/`:

| Script | Why |
|---|---|
| `gen-redirects.mjs` | Writes `_redirects` + `_headers`, static-before-splat, **and** an nginx map — so the same rules work on Pages or a local origin |
| `r2-media.mjs` | Uploads media to R2 |
| `image-sizes.mjs` | Injects width/height — stops layout shift |
| `build-search-index.mjs` | Prior art for the search index |

### 2.6 Images: R2

Images go to R2 behind a custom domain (`media.mysecure.homes`), referenced by absolute URL, with a single splat rule
in `_redirects` for legacy paths. The archiver downloads from `cdn.freshstore.cloud` preserving original paths, so the
R2 keys can mirror them and old image URLs keep resolving.

**Do not** carry over the current site's hotlinking of `m.media-amazon.com` — without PA-API approval that breaches
the Associates Operating Agreement, and it is already a documented problem on bestlooking.skin.

### 2.7 Products: AtroPIM

AtroPIM (`pim.fxnstudio.com`, already running and already feeding two sites) owns products, offers, prices, images
and categories. An export writes `src/data/*.json`, Astro builds the pages from it at build time. This is what closes
the gap the CSV export cannot: **no prices, no offers, no images, no product→category mapping**.

Add a `mysecure.homes` channel and model the 294 products there. Note AtroPIM is a **build-time** source — Pages
serves static output, so there is no runtime call and no API exposure.

### 2.8 Forms

Static output has no server, so `/contact` and `/newsletter` need either a Pages Function (`functions/`), or an
external handler. Your sibling sites use `nodemailer` and `resend`; Resend from a Pages Function is the least
infrastructure.

### 2.9 Content organisation: hub and spoke

You already have the right structure — the **16 `/article-category/` pages are topic hubs**, the 64 articles are
spokes, averaging 4 per hub, which is credible cluster depth. Make it explicit: each hub links down to its spokes,
each spoke links back up and across to its commercial category. The theme's `category` taxonomy maps onto the hubs
directly, which is why §2.2 renames the route rather than inventing a new one.

## 3. Build only the pages that deserve to exist

Your instruction was to create only good-quality pages. Applied to the measured data:

| Type | URLs | Build? | Why |
|---|---:|---|---|
| Articles | 64 | ✅ **Build all** | Median 880 words. The genuine asset |
| Article-category hubs | 16 | ✅ **Build all** | Structurally essential; needs ~300 words of new intro copy each |
| Categories | 32 → **~24** | ✅ Build, after consolidation | Median 322 words; §6 merges the duplicates |
| Static pages | 11 | ✅ Build all | Rewrite from the archive; no export data |
| Brands | 107 → **4** | ⚠️ Build only the 4 with content | 103 are empty. An empty brand page is a liability |
| **Products** | **294** | ✅ **Build all** — decided 2026-12-03 | 293 median words; images/prices/offers must come from AtroPIM before publishing (see below) |

**Result:** every one of the 421 original URLs gets a real page — no products redirect to their category.

### The product decision is the whole decision

294 pages at ~293 words with no image and no price is the textbook thin-affiliate pattern. Published as the export
stands, they would be most of the site and would define how search engines see it. Three honest options were on the
table:

1. **Don't publish product pages.** 301 all 293 to their category. The site becomes a security-advice publication with
   64 strong articles and 24 commercial categories. Lowest risk, fastest, and defensible on quality.
2. **Publish a curated subset.** Pick the 30–50 products you can give real images, current prices, live offers and
   first-hand commentary. 301 the rest. Best balance of effort and risk.
3. **Publish all 294.** Only viable *after* solving images and offers. Until then it recreates the problem you are
   migrating away from.

**Decided 2026-12-03: option 3 — publish all 294.** This matches the SSR/D1 architecture already built
(`src/pages/products/[slug].astro`, `/categories/[slug].astro` and `/all-products.astro` all query D1 expecting
every product to exist, not a curated subset) rather than the doc's earlier recommendation of option 2.

**This decision is conditional, not a free pass.** The whole reason option 3 was flagged "only viable after solving
images and offers" is still true: `products`, `brands`, `product_categories` and `offers` in Cloudflare D1
(`schema.sql`) are schema-only — zero rows, confirmed empty both locally and (absent evidence otherwise) in
production. Every product/category/brand page currently renders its "No products listed yet" fallback. **Publishing
all 294 is not done until the AtroPIM export (§2.7) actually populates real images, prices and offers for all 294** —
until then, do not treat the empty-grid pages as finished, and do not let real traffic reach 294 pages of bare
293-word copy with no image or price. The product descriptions themselves (the 293-word copy) are good enough to
ship as-is; it is the missing commerce data that gates this.

### Not building ≠ 404

This is the one place the quality goal and the SEO goal collide, and there is a correct answer: **every URL you do not
build gets a 301 to its closest live equivalent.** Never a 404, never a blanket redirect to the homepage (Google
treats that as a soft 404). Mapping:

| Dropped | Redirect target |
|---|---|
| `/brands/<slug>` (the 103 empty) | `/brands` |
| merged categories | the surviving category |

(`/products/<slug>` no longer drops: all 294 are being built per the decision above.)

Keep that map in `data/static/redirects.json` so it is reviewable, testable and never lost.

---

## 4. Content you must write, because the export has none

| Need | Count | Words each | Notes |
|---|---:|---:|---|
| Article-category hub intros | 16 | ~300 | No CSV exists for these |
| Static page copy | 11 | varies | Includes `/about`, `/contact`, policy text |
| Category copy, new categories | ~6 | ~350 | §6 additions |
| Product commentary (option 2) | 30–50 | ~150 | Your own verdict, not spec regurgitation |

The products CSV already carries `author_rating`, `author_verdict`, `author_pros`, `author_cons`,
`review_score` and `review_quantity`. **That is real editorial signal and the only thing differentiating these
pages — carry it across and show it prominently.**

---

## 5. Build-time checks worth having

Put these in `scripts/` and run them in the deploy, so the SEO contract can't silently break:

1. **Redirect contract** — assert all 421 original URLs return 200 or 301 (never 404/500).
2. **Canonical sanity** — every page emits exactly one self-referencing canonical on the apex host, no trailing slash.
3. **Metadata completeness** — no page ships without a unique title and meta description.
4. **Thin-content gate** — fail the build if a publishable page is under a word threshold. This is what stops the
   294-thin-product problem recurring.
5. **Internal-link integrity** — every internal href resolves (all 13 in the current article bodies do today).
6. **No `cdn.freshstore.cloud`** references anywhere in the output.

---

## 6. Current categories: what's wrong, and what to add

> **Applied 10 Dec 2026:** the six categories that were never on the live menu and had no products now 301 to their
> parent (smart-bulbs-2, smart-light-switches-3, smart-light-strips-5 -> smart-lighting-1; smart-air-conditioners-15,
> smart-humidifiers-17, smart-dehumidifiers-18 -> smart-appliances1718384391-7618), via `categoryRedirects` in
> src/config/productCategories.ts. The §6.3 typo is fixed (title only; slug unchanged). The rest of §6 is still open.
>
> **Changed 1 Jan 2027:** `smart-bulbs-2`, `smart-light-switches-3` and `smart-light-strips-5` are live pages again, under
> `smart-lighting-1`, and hold all its products. Their redirects are gone.

> **Applied 1 Jan 2027:** 26 category pages became 20. smart-plugs1718959205-7265 and smart-outlets -> smart-plugs-4;
> indoor-cameras-69 -> indoor-cameras; smart-surveillance-cameras -> outdoor-cameras; smart-alarms-11 ->
> smart-alarm-systems; smart-home-automation -> smart-home. Alarm systems and security lighting now sit under
> security-systems; lighting, thermostats and hubs under smart-home. New titles on unchanged addresses: Smart Displays
> and Speakers, Security Camera Systems, Video Doorbells, Smart Lighting, Indoor Cameras, Outdoor Cameras. This settles
> §6.1 (except the timestamp slug), §6.2 and the plug split. The sections below describe the tree before that. Still
> open: new categories (§6.6). All 20 pages have buying advice since 1 Jan 2027. Smart Appliances stays
> (decided 1 Jan 2027).

The tree is 7 roots and 25 children. It has six real defects.

### 6.1 Titles and slugs disagree (7 cases)

| Title | Slug | Problem |
|---|---|---|
| Indoor Security | `/categories/indoor-cameras` | Slug says cameras, title says security — **and it has a child called Indoor Cameras** (`indoor-cameras-69`) |
| Outdoor Security | `/categories/outdoor-cameras` | Same mismatch |
| Home Security Systems | `/categories/security-systems` | Tolerable |
| Smart Home Technology | `/categories/smart-home` | Tolerable |
| Smart Home Hub | `/categories/home-assistants1718384389-6906` | Timestamp slug |
| Automated Lighting | `/categories/smart-lighting-1` | Mismatch |
| Home Automation | `/categories/smart-home-automation` | Tolerable |

A slug that contradicts its title confuses both users and search engines about what the page targets.

### 6.2 Duplicate and overlapping categories

- **Two hub categories**: "Smart Home Hub" (`home-assistants…`) under Smart Home Technology, and "Smart Hubs"
  (`smart-hubs-29`) under Home Automation. Same thing, two branches.
- **Two alarm categories**: "Smart Alarm Systems" under Indoor Security, "Smart Alarms" (`smart-alarms-11`) under Home
  Security Systems.
- **Camera sprawl**: Indoor Security (`indoor-cameras`) → Indoor Cameras (`indoor-cameras-69`); Outdoor Security
  (`outdoor-cameras`) → Smart Surveillance Cameras. Four overlapping camera pages.
- **A vague catch-all**: "Security & Surveillance" (`security-surveillance-7`) sits *inside* Home Security Systems and
  duplicates its parent.
- **A tautological split**: "Smart Plugs and Outlets" → "Smart Plugs" + "Smart Outlets".

### 6.3 A live typo

**"Outoor Security Lighting"** (`/categories/security-lighting`) — missing `d`. Fix the title; keep the slug.

### 6.4 Topical dilution — the big one

The site is called **mysecure.homes**. Yet the taxonomy includes Smart Air Conditioners (192 words), Smart Humidifiers
(210), Smart Dehumidifiers (223) and Smart Light Strips — the four thinnest categories, and none of them about
security. The product data agrees: of 294 products, a cluster of ~16 are decorative **RGBIC light strips** (Govee,
DayBetter) and ~10 are **smart speakers and displays** (Echo, Alexa, Google Nest) — neither being security hardware.

Climate control and mood lighting compete for a completely different audience and dilute the topical signal of a
security domain. **Recommendation: drop or spin them out**, and let this site be unambiguously about home security.

### 6.5 Thin leaves

Smart Air Conditioners (192w), Smart Humidifiers (210w), Smart Light Switches (213w), Smart Dehumidifiers (223w). If
they survive 6.4, they need real copy or they should merge upward.

### 6.6 Proposed categories to add

Gaps for a home-security site, in rough priority:

| Category | Why |
|---|---|
| **Video Doorbells** | Promote out of Home Security Systems — one of the highest-intent terms in the niche |
| **Water Leak & Flood Sensors** | Standard security-sensor category, absent entirely |
| **Glass-Break Sensors** | Absent; a recognised search category |
| **Garage Door Controllers** | Absent; high intent |
| **Baby & Pet Monitors** | Camera-adjacent, large search volume, genuinely security-shaped |
| **Smart Safes & Lockboxes** | Absent; strong commercial intent |
| **Battery vs Wired Cameras** | A comparison axis buyers actually search |
| **PoE / NVR Systems** | Serves the prosumer end, currently unserved |
| **Professional Monitoring Services** | Service rather than hardware; high-value affiliate category |

Add these **only with real content** — each needs ~350 words and products or articles to justify it. An empty category
is worse than a missing one.

### 6.7 Target shape

```
Cameras & Surveillance        (merge the 4 camera pages)
  ├── Indoor Cameras
  ├── Outdoor Cameras
  ├── Video Doorbells                    ← promoted
  ├── Baby & Pet Monitors                ← new
  └── PoE / NVR Systems                  ← new
Alarms & Sensors              (merge the 2 alarm pages)
  ├── Alarm Systems
  ├── Motion Sensors
  ├── Door & Window Sensors
  ├── Glass-Break Sensors                ← new
  ├── Water Leak Sensors                 ← new
  └── Smoke & CO Detectors
Locks & Entry
  ├── Biometric Locks
  ├── Keypad Locks
  ├── Garage Door Controllers            ← new
  └── Smart Safes & Lockboxes            ← new
Security Lighting             (typo fixed)
Smart Home Control            (merge the 2 hub pages)
  ├── Hubs & Gateways
  ├── Smart Plugs & Outlets              (children merged in)
  └── Thermostats
Monitoring Services                      ← new
```

Roughly **24 categories**, down from 32, with every duplicate resolved.

**Every slug change needs a 301 from the old URL.** Given how little traffic exists today (4 recorded product visits),
this is the cheapest moment you will ever get to fix the taxonomy. Doing it later costs far more.

---

## 7. Open questions

1. ~~**Product pages** — option 1, 2 or 3 in §3? This gates everything else.~~ **Decided 2026-12-03: option 3,
   publish all 294** — see §3. Conditional on the AtroPIM export actually populating D1 before launch.
2. **Topical scope** — does the site stay security-only (dropping climate and decorative lighting), or stay a general
   smart-home store? §6.4 assumes security-only.
3. **Slug cleanup** — fix the title/slug mismatches and timestamp slugs with 301s, or keep the URLs exactly as indexed?
4. **The 103 empty brands** — write content, or redirect to `/brands`?
5. **New categories** — which of the 9 in §6.6, and who writes the copy?
