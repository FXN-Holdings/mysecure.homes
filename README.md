# mysecure.homes

Migrating **mysecure.homes** off FreshStore onto a self-owned Astro build, keeping every indexed URL intact.

This repository currently holds the **migration work** — the source export, the site analysis, and the tooling that
turns both into theme-ready content. The Astro site itself lands here next..

---

## Where to start

| Document | What it answers |
|---|---|
| **[MIGRATION-PLAN.md](MIGRATION-PLAN.md)** | What the live site is, the 421-URL contract, what the export does and does not contain, risks, and the phased plan |
| **[CONTENT-AND-TAXONOMY-PLAN.md](CONTENT-AND-TAXONOMY-PLAN.md)** | Folder structure for the theme, which pages are worth building, and a review of the 32 categories |

Read `MIGRATION-PLAN.md` §1 first. The short version: the URL structure is easy to preserve; the hard part is that
the CSV export contains **no images, no prices, no offers and no product→category mapping**, and 27 URLs have no
export data at all.

---

## The stack

| Layer | Choice |
|---|---|
| Framework | **Astro 7 + Tailwind 4** — the `semnal` theme from [`FXN-Holdings/XOCO-Themes`](https://github.com/FXN-Holdings/XOCO-Themes/tree/main/themes/semnal) |
| Output | Articles and pages built ahead; product, brand and category pages rendered by the Node server |
| Hosting | **Our own server** (see below), not Cloudflare Pages |
| Product data | **Directus** (`directus.fxnstudio.com`), exported to `data/catalog.json`; the former AtroPIM copy is frozen |
| Forms | Pages Function + Resend |

---

## Hosting: `devserver`, 94.23.205.188 (since 9 Dec 2026; live on the main domain and moved servers 17 Dec 2026)

The main domain is live: `mysecure.homes` and `www` are A records **proxied through Cloudflare** (zone `mysecure.homes`) to the
origin **94.23.205.188**. DNS left FreshStore; check MX and TXT there before assuming email still follows the old records.
The `dev.mysecure.homes` preview no longer resolves in public DNS — its vhost and certificate are still on the server, so the
host answers it locally, but the subdomain is effectively retired now that the main domain serves the same build.

- Folder `/opt/sites/mysecure.homes`, branch `main`; `mysecure-homes.service` on 127.0.0.1:3015, log `/var/log/mysecure-homes.log`, nginx `/etc/nginx/sites-available/mysecure.homes` (plus `mysecure.homes.http` for port 80, and `dev.mysecure.homes` for the preview).
- **Moved from 51.161.208.188 to 94.23.205.188 on 17 Dec 2026.** Cloudflare's origin had already been pointed at the new server
  while it held no copy of the site, so requests fell through to the first SSL vhost there and were **301-redirected to
  `https://www.bestlooking.skin/`** until the tree was synced, `npm ci` run, `./deploy.sh` completed and the two vhosts enabled.
  The certificate (issued 16 Dec 2026, valid to 16 Mar 2027) was copied across with its renewal config; the same ACME account
  already existed on the new server, so webroot renewal works there. On the old server the service and both vhosts are now
  disabled and `/opt/sites/mysecure.homes` is left on disk as a cold copy. `.env.local`, `data/` (including
  `catalog.live.json`) and `/opt/media/mysecure.homes` came across; `node_modules` and the build directories did not.
- Deploy: commit, then `./deploy.sh` (builds aside, swaps, rolls back if the site does not answer). Pushing does not deploy.
- Offers and prices: `/opt/projects/crontab.fxnstudio.com/scripts/prices-mysecure.sh --run` runs from Crontab UI every Tuesday at 06:00 UTC. It checks Directus prices, guards large changes, commits and pushes `data/catalog.json`, then publishes `data/catalog.live.json` without rebuilding the site. Use `--plan` for a read-only cost estimate. Never edit `data/catalog.json` by hand; job details are in `/opt/projects/crontab.fxnstudio.com/scripts/README.md`.
- Merged and hidden product pages (9 Dec 2026): duplicates of one product get a 301 to the page kept, and products nobody could confirm are `noindex` and left out of the sitemap. Both lists live in `/opt/projects/pim.fxnstudio.com/sync/config/mysecure-pages.json`; remove a line there and re-export to undo it.
- `src/lib/db.ts` loads that file into an in-memory SQLite database with the same calls as D1, so page queries work unchanged.
- Article covers are at most 1600px wide (JPG for photos): Astro serves the original as the `<img src>` fallback, so a larger cover is sent whole. Titles get " | MySecure.Homes" only when they fit in 60 characters; titles kept from the old site (`seo.title`, category SEO titles, the home page) are used as they are.
- `cover.heading: true` puts the category, title and excerpt over a text-free cover with products on the right; cards and thumbnails crop such covers from the right. `cover.social` (optional, 1200x630 JPG with the title built in, e.g. `./social.jpg`) becomes the og:image and twitter:image; re-render it when the title changes. Without it the cover is shared.
- Addresses have no trailing slash, as on the old site (`trailingSlash: "never"`): write links as `/about`, not `/about/`. The server sends the slash form to the plain one with a 301. Unknown addresses answer 404.
- Product lists (17 Dec 2026): page 2 and later (`?page=2`) have their own title and canonical and are in the sitemap; a page past the end goes to the last one. Sorted and filtered views (`sort`, `brand`, `category`, `topic`) are blocked in robots.txt. Author pages are only at `/authors/<slug>`; `/author/<slug>` is a 301.
- Brand buying notes: `src/data/brand-copy.json`, two paragraphs per brand slug, written from the catalog's product facts (no prices, no testing claims). Update a brand's entry when its products change.
- Brand profiles: `src/data/brands/<slug>.json` (format in `src/lib/brand-profiles.ts`): background, support contacts, warranty, manuals and questions, each with its source page and the date checked. After editing, run `node scripts/check-brand-profiles.mjs [slug]`; it finds dead links and phone numbers or emails no longer on the maker's page. A brand without a profile keeps the plain page.
- Brand page layouts: `src/lib/brand-layout.ts` picks one of five from what the brand has (one product, no own website, dated history, many manuals, or none of these).
- Product photos: use `productImage(url, size)` from `src/lib/product-image.ts`, which asks Amazon's image server for a WebP of that size, rather than the raw `image_url`.
- Redirects for old addresses are in `astro.config.mjs`. The Pages project, D1 database and R2 bucket still exist, unused.

### Go live — done

Done on 94.23.205.188: both vhosts are enabled, the certificate covers `mysecure.homes` and `www.mysecure.homes`, and
`curl -sI https://mysecure.homes/about` answers 200 with no `X-Robots-Tag`. DNS is now Cloudflare-proxied rather than
unproxied A records at FreshStore, so the origin address is not public.

Still outstanding: resubmit `/sitemap.xml` in Search Console for the main domain.

---

## What is in here

```
articles-*.csv       64 articles   — the quality asset (median 880 words)
products-*.csv      294 products   — median 293 words, no images, no prices
categories-*.csv     32 categories
brands-*.csv        107 brands     — 103 are completely empty
analytics-*.csv    5,549 visitors  — visits_count is 0 in every row

url-inventory.tsv   the 421 indexed URLs, typed, from sitemap.xml
scrape-freshstore.mjs      archives the live site (the only source for images and 27 pages)
build-theme-content.mjs    turns archive + CSVs into src/content/posts/<slug>/{index.md,cover.jpg}
```

`producton20261202104823_*.csv` is **not** part of this export — it is an AtroPIM product template that was dropped
in the folder by mistake. Ignore it.

---

## Running the tooling

```bash
# 1. See what would be archived (free, fetches nothing)
node scrape-freshstore.mjs --list

# 2. Archive the live site — images included
node scrape-freshstore.mjs --run --images --delay 2500

# 3. Turn it into theme content (dry run first)
node build-theme-content.mjs
node build-theme-content.mjs --write \
  --author-name "Kritin Curtis" --author-role "Editor"
```

### What blocks step 3 today

1. **Cover images.** The theme validates front matter with Zod and `cover` is required, so **no post compiles
   without one**. The export names every cover on `cdn.freshstore.cloud`; `node fetch-covers.mjs --run` downloads them.
2. **Article categories.** 56 of 64 articles get their category from the archived `/article-category/` pages, which
   have not been captured yet.

**Nothing Google indexed may change.** Folder names, URLs, slugs and titles stay exactly as they are on the live
site. `build-theme-content.mjs` enforces the parts it controls:

- each post folder is the original slug, and a slug not in `url-inventory.tsv` is refused rather than written;
- the indexed `<title>` (`meta_title`, which differs from the on-page title on 60 of 64 articles), the meta
  description and the canonical URL go into each post's `seo:` front matter, verbatim;
- `categories.ts` carries each category's original URL slug (`categorySlugs`) and its title and description
  (`categorySeo`), so `/article-category/alarm-systems1718377002-4902` is never "tidied" into `alarm-systems`.

The theme's Zod schema and `<head>` layout must be extended to read `seo` and `categorySlugs` before launch.
Until then it silently ignores them and falls back to the on-page title.

**The byline is decided:** every article is credited to **Kritin Curtis, Editor**. No author column exists in any
CSV and the theme requires `{name, role}`; a real named author is also an E-E-A-T requirement here, since Google
treats home security as YMYL content.

`build-theme-content.mjs` refuses to write an incomplete post rather than substituting a placeholder cover or
inventing an author, and lists what is missing in `theme-content/NEEDS-ATTENTION.md`.

### ⚠️ Archive before the account lapses

`cdn.freshstore.cloud` and the live pages disappear when the FreshStore account closes. **Step 2 is the only chance
to capture the images, the offer/price data in the JSON-LD, the product→category mapping in the breadcrumbs, and the
27 URLs with no CSV.** Nothing else in this plan is time-critical. This is.

### BunnyCDN will throttle you

The live site sits behind BunnyCDN bot protection: a non-browser User-Agent gets `403`, and bursts get `429`. Both
raw `fetch` and headless Chromium were blocked from this server during testing. Either allowlist the server's egress
IP in the Cloudflare/BunnyCDN dashboard (fast, clean) or run the archiver with a long `--delay` and accept several
passes.

---

## Sovrn Commerce

The shared layout loads the [Sovrn Commerce script](https://developer.sovrn.com/docs/javascript-api)
with the public site key. Product offers keep their original URLs. The `norewrite`
class protects Amazon, eBay, Walmart and non-sponsored links. Other retailers
are eligible for conversion on click. Do not also wrap these URLs on the server.
Run `node --test tests/affiliate.test.mjs` with Node 24 to check exclusions.

## Ads and analytics

Both are configured in `src/config/ads.ts`, and both are inert until filled in. Neither loads in
`astro dev` or `astro preview`, only in a production build.

**Ads go on articles only.** `BaseLayout` takes an `ads` prop, off by default, and
`src/pages/articles/[slug].astro` is the one page that passes it. The product, brand and category
pages do not load the AdSense script at all: they earn through affiliate click-outs, worth far
more per click than a display impression, and an ad beside the retailer offers would both undercut
that click and sit against the buttons AdSense's accidental-click rules are written about. Keeping
the script off them also keeps Auto ads off them, which no dashboard setting reliably does.

Switching ads on, in order:

1. Record a GA4 baseline first. Set `analytics.measurementId` and deploy. In GA4, mark
   `affiliate_click` as a key event; it carries `page_type`, `link_domain` and `link_url`, so the
   click-out rate per page type is readable before any ad exists. Give it two weeks.
2. Create the ad units in AdSense (Ads → By ad unit) and paste each unit's `data-ad-slot` digits
   into `ads.slots`. Start with `articleInContent` and `articleSidebar`; leave `articleMidBody`
   empty until the first two have a measured effect on the click-out rate.
3. Set `ads.enabled` to true. Nothing loads AdSense until this is on.
4. For the anchor format, enable Auto ads in the dashboard with **only** Anchor selected. It
   appears on article pages alone, because they are the only pages loading the script.
5. Check that the consent message is live (AdSense → Privacy & messaging). The privacy policy
   already tells EEA, UK and Swiss readers it is, and it signals consent mode to both AdSense and
   GA4. No consent default is set in code: one there would silently stop measurement if that
   message were ever turned off.

Each slot reserves its height from first paint, and an unfilled unit collapses, so filling an ad
shifts no layout — Core Web Vitals carry the rankings these pages live on. If a unit's usual fill
is a different height, change its `minHeight` to match or the reserve is wasted.

---

## The SEO contract

421 indexed URLs across six shapes. Full inventory in `url-inventory.tsv`.

| Type | URLs | Pattern |
|---|---:|---|
| Static pages | 11 | `/about`, `/all-products`, … |
| Articles | 64 | `/articles/<slug>` |
| Article categories | 16 | `/article-category/<slug>` |
| Product categories | 32 | `/categories/<slug>` |
| Products | 293 | `/products/<slug>` |
| Brands | 5 | `/brands/<slug>` |

Canonical host is the **apex** (`https://mysecure.homes`), **no trailing slash**; `www` and `http` both 301 to it.

**Any URL not rebuilt gets a 301, never a 404.** Cloudflare Pages reads `public/_redirects`, which allows 2,100
static rules but only **100 containing a splat**, and silently drops rules past a limit — so keep every static rule
first and splats for media only. `gen-redirects.mjs` in
`/opt/sites/cloudflare-pages/nxtsmarthome.com.au/scripts/` already does this correctly and should be ported rather
than rewritten.
