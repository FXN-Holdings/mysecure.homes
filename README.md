# mysecure.homes

Migrating **mysecure.homes** off FreshStore onto a self-owned Astro build, keeping every indexed URL intact.

This repository currently holds the **migration work** — the source export, the site analysis, and the tooling that
turns both into theme-ready content. The Astro site itself lands here next..

---

## Where to start

| Document | What it answers |
|---|---|
| **[MIGRATION-PLAN.md](MIGRATION-PLAN.md)** | What the live site is, the 421-URL contract, what the export does and does not contain, risks, and the phased plan |
| **[CONTENT-AND-TAXONOMY-PLAN.md](CONTENT-AND-TAXONOMY-PLAN.md)** | Folder structure for the theme, which pages are worth building, and a review of the product categories (20 pages since 1 Jan 2027) |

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
| Product data | **Strapi** publishes approved exports to `data/catalog.live.json`. The bundled catalog seeds new installations. |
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
- Deploy: commit, then `./deploy.sh` (builds aside, swaps, rolls back if the site does not answer). Only one deploy runs at a time; a second one waits for the first. Pushing does not deploy.
- Offers and prices: Crontab UI runs `prices-mysecure-daily.sh --run` daily at 05:00 UTC for eBay and Walmart through the eBay Browse and Impact APIs. It runs `prices-mysecure.sh --run` on Tuesdays at 06:00 UTC for other supported retailer pages. Both leave Amazon unchanged, guard large changes, save approved offers to Strapi, re-export the MySecure channel, publish `data/catalog.live.json` without rebuilding. Deploys preserve live data. Back up the live catalog and its .history file together. Charts refresh on the next build. Use `--plan` for offline counts or `--preview` as root to check prices without publishing. A third job, `prices-mysecure-sync.sh --run`, publishes mapped Strapi product and offer edits every ten minutes. All three scripts and their README are in `/opt/projects/crontab.fxnstudio.com/scripts/`. Never edit the catalog by hand.
- Merged and hidden product pages (9 Dec 2026): duplicates of one product get a 301 to the page kept, and products nobody could confirm are `noindex` and left out of the sitemap. Both lists live in `/opt/projects/pim.fxnstudio.com/sync/config/mysecure-pages.json`; remove a line there and re-export to undo it.
- `src/lib/db.ts` loads that file into an in-memory SQLite database with the same calls as D1, so page queries work unchanged.
- Article covers are at most 1600px wide (JPG for photos): Astro serves the original as the `<img src>` fallback, so a larger cover is sent whole. Titles get " | MySecure.Homes" only when they fit in 60 characters; titles kept from the old site (`seo.title`, category SEO titles, the home page) are used as they are.
- Article covers need no setting: every build runs `scripts/cover-focus.mjs`, which recognises a cover with an empty left side, writes the product position to `src/data/cover-focus.json`, and lets the article page put the title on the cover and the products at mid-height. Commit that file when a new article changes it.
- `cover.heading: true` (set by itself for such covers, or by hand to force it) puts the category, title and excerpt over a text-free cover with products on the right; cards and thumbnails crop such covers from the right. `cover.social` (optional, 1200x630 JPG with the title built in, e.g. `./social.jpg`) becomes the og:image and twitter:image; re-render it when the title changes. Without it the cover is shared.
- Addresses have no trailing slash, as on the old site (`trailingSlash: "never"`): write links as `/about`, not `/about/`. The server sends the slash form to the plain one with a 301. Unknown addresses answer 404.
- Product lists (17 Dec 2026): page 2 and later (`?page=2`) have their own title and canonical and are in the sitemap; a page past the end goes to the last one. Sorted and filtered views (`sort`, `brand`, `category`, `topic`) are blocked in robots.txt. Author pages are only at `/authors/<slug>`; `/author/<slug>` is a 301.
- Category buying advice: `src/content/category-guides/<category slug>.md`. The text before the first `##` shows above the products, the rest below them, on page 1 without a brand filter. Each batch is approved before release. Search title, description and the line under the heading come from Strapi.
- Brand buying notes: `src/data/brand-copy.json`, two paragraphs per brand slug, written from the catalog's product facts (no prices, no testing claims). Update a brand's entry when its products change.
- Brand profiles: `src/data/brands/<slug>.json` (format in `src/lib/brand-profiles.ts`): background, support contacts, warranty, manuals and questions, each with its source page and the date checked. After editing, run `node scripts/check-brand-profiles.mjs [slug]`; it finds dead links and phone numbers or emails no longer on the maker's page. A brand without a profile keeps the plain page.
- Brand page layouts: `src/lib/brand-layout.ts` picks one of five from what the brand has (one product, no own website, dated history, many manuals, or none of these).
- Product photos: use `productImage(url, size)` from `src/lib/product-image.ts`, which asks Amazon's image server for a WebP of that size, rather than the raw `image_url`.
- Redirects for old addresses are in `astro.config.mjs`. The Pages project and D1 database still exist, unused.

### Go live — done

Done on 94.23.205.188: both vhosts are enabled, the certificate covers `mysecure.homes` and `www.mysecure.homes`, and
`curl -sI https://mysecure.homes/about` answers 200 with no `X-Robots-Tag`. DNS is now Cloudflare-proxied rather than
unproxied A records at FreshStore, so the origin address is not public.

Still outstanding: resubmit `/sitemap.xml` in Search Console for the main domain. Since 1 Jan 2027 it lists one sitemap per kind of page (articles, products, categories, brands, pages; `chunks` in `astro.config.mjs`), and `/sitemap-0.xml` redirects to it.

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

## Amazon cards in articles

The article build inserts up to two distinct products per article, each after its matching passage. Reviewed placements in
`src/lib/article-products.ts` pair an article and phrase with a catalog product slug. New articles
can also match a full catalog product name. Cards require a direct Amazon US affiliate link for
the product’s ASIN. The card uses catalog highlights and leaves current pricing to Amazon.

## Ads and analytics

Analytics and the AdSense publisher ID are configured in `src/config/ads.ts`. AdSense loads on
full article pages in production. Neither loads in `astro dev` or `astro preview`.

**Ads go on full articles only.** `BaseLayout` takes an `ads` prop, off by default. The article
route passes it. The `/articles` archive and `/article-category` hubs keep it off because Auto ads
can push their headings below a large ad. Product, brand and product-category pages keep it off:
they earn through affiliate click-outs, and an ad beside retailer offers risks accidental clicks.

**In-article ads.** `src/lib/article-ads.ts` places one to four ads per article at build time, only at
section breaks: none in the opening, at least 350 words apart, and none beside a product box or after
the FAQ starts. They need an "In-article ad" unit: put its slot ID in `ads.inArticleSlot`. While that
is empty, no unit is rendered. `astro dev` shows a grey stand-in at each position. Keep the
"Advertisements" label: AdSense forbids ads that pass as editorial content. Once the slot ID is set,
turn off Auto ads' in-page formats, or both will fill the same article. Run
`node --test tests/article-ads.test.mjs` to check the rules.

Manage Auto ads formats and placements in the AdSense dashboard. `ads.enabled` is true; set it to false to pause loading the publisher script.
Start with in-page ads within article text, after the opening section and between later sections.
Keep the title, cover, contents, product boxes and retailer links clear of ads. Use the AdSense
preview and excluded areas to correct any poor Auto ads positions; compare page RPM and affiliate
earnings before raising ad density. The site also serves `public/ads.txt` for this publisher ID.
Check that the consent message is live in AdSense → Privacy & messaging. The privacy policy tells
EEA, UK and Swiss readers it is, and it signals consent mode to AdSense and GA4.

---

## Automatic article release (since 1 Jan 2027)

Press **Publish** on an article in Strapi and it goes live by itself: on its Publish date, shortly after midnight Perth time, or
within about five minutes when that date has passed. Drafts never go live: every article still needs a person to publish it.
Unpublishing takes an article off the website the same way.

- The date rule is in the Strapi export (`early()` in `scripts/hubs/publish.cjs` of strapi.fxnstudio.com), so a manual `./deploy.sh` follows it too.
  An article that is already on the website stays there when its date is moved ahead.
- `scripts/auto-release.sh`, run every minute by `mysecure-auto-release.timer` (units in `scripts/systemd/`). When something is new or due, it exports,
  commits the export, runs `./deploy.sh`, checks that the article's page loads and pushes to `main`.
- It waits while another deploy runs, while this folder has uncommitted changes outside `src/content/posts`, `data/catalog.json` and
  `src/data/cover-focus.json`, or while it has commits that are not on GitHub. **Commit and push code changes here, or new articles stay off the website.**
- A refused export or a failed build leaves the website as it was. After three tries it stops until something is published again.
  It emails the owner then, after three hours of waiting, and when a new article's page does not load.
  More than three articles unpublished at once needs a manual `./deploy.sh`.
- Log: `journalctl -u mysecure-auto-release`. Pause: `systemctl disable --now mysecure-auto-release.timer`. Test: `bash scripts/auto-release.test.sh`.

## Articles from BabyLoveGrowth

BabyLoveGrowth posts each finished article to `/api/blog-webhook` (`src/lib/blog-webhook.ts`). It is saved in Strapi as a **draft** on the
mysecure.homes channel, with its cover. Choose a category and author there, check it and press **Publish**; the automatic release does the rest.
An article that is already in Strapi, as a draft or published, is never written over.

Needs `BLOG_WEBHOOK_SECRET` (shown in BabyLoveGrowth's webhook setup) and `STRAPI_API_TOKEN` in `.env.local`. The Strapi token is a custom one:
find on channel; find and create on article; upload on upload. Test: `node --test tests/blog-webhook.test.mjs`.

## Cloudflare cache

Set up 1 Jan 2027, the same way as nxtsmarthome.com.au. Cloudflare keeps a copy of every page and file, so most visits do not reach this server.

- Cache Rules on the zone make everything eligible and follow the server's headers. `/contact`, `/api/` and `/.well-known/` are never cached.
  A new page that handles a form or depends on the visitor must be added to that rule **and** to the `$msh_edge_cache` map in nginx.
- nginx (`/etc/nginx/sites-available/mysecure.homes`) sends `Cloudflare-CDN-Cache-Control: public, max-age=60` for pages, so a price change
  takes about a minute to show. `/_astro/` files and resized images keep their own long lifetime. Error pages are never kept.
- Every deploy, including the automatic article release, empties the cache with `scripts/purge-cloudflare.sh`. It needs a Cloudflare API token with only
  Zone > Cache Purge > Purge on this zone, in `/root/.config/cloudflare/mysecure-cache-purge.token` (mode 600). Without it the deploy still goes
  live, says "Cloudflare cache not cleared", and pages follow within about a minute. Test: `bash scripts/purge-cloudflare.test.sh`.
- A page cached just before a deploy still finds its files: nginx falls back to `dist-prev/client/_astro`.
- A Configuration Rule turns Cloudflare's email obfuscation off for this host.
- nginx now logs the visitor's own address instead of Cloudflare's, which the contact form's limit per visitor relies on. Cached visits are not in the nginx log.
- To undo: disable the two Cache Rules (Cloudflare > Caching > Cache Rules). nginx config before the change: `/root/mysecure-nginx.before-cloudflare-cache`.

## The SEO contract

421 indexed URLs across six shapes. Full inventory in `url-inventory.tsv`.

| Type | URLs | Pattern |
|---|---:|---|
| Static pages | 11 | `/about`, `/all-products`, … |
| Articles | 64 | `/articles/<slug>` |
| Article categories | 16 | `/article-category/<slug>` |
| Product categories | 20 | `/categories/<slug>` |
| Products | 293 | `/products/<slug>` |
| Brands | 5 | `/brands/<slug>` |

Canonical host is the **apex** (`https://mysecure.homes`), **no trailing slash**; `www` and `http` both 301 to it.

**Any URL not rebuilt gets a 301, never a 404.** Cloudflare Pages reads `public/_redirects`, which allows 2,100
static rules but only **100 containing a splat**, and silently drops rules past a limit — so keep every static rule
first and splats for media only. `gen-redirects.mjs` in
`/opt/sites/cloudflare-pages/nxtsmarthome.com.au/scripts/` already does this correctly and should be ported rather
than rewritten.

## Images: Cloudflare R2 (since 17 Dec 2026)

Images are served from the R2 bucket `mysecure-homes-media` at `https://media.mysecure.homes`. The site itself still runs on this server.

- Keep site paths in content and data (`/products/`, `/brand-logos/`, `/diagrams/`); the build turns them into R2 addresses. A file has the same path in the bucket.
- The originals stay on this server: they are the source for uploads and the backup, so do not delete them.
- `./deploy.sh` uploads new images and the build's article covers before the new build goes live, and stops if that fails. `npm run media:upload` does it by hand and also refreshes `data/r2-media.json` (commit it).
- The uploader (settings in its `config.json`) compares checksums, uploads only new and changed files, never deletes
  anything, and creates the bucket and its domain if they do not exist. It uses this machine's Wrangler login.
- Replacing an image under the same name can take a day to show (cache); use a new file name when it must show at once.
- `scripts/r2-rewrite.mjs` (part of `npm run build`) points article covers and diagrams in the ready-made pages at R2.
- Product photos on `m.media-amazon.com` stay on Amazon: the Associates agreement limits copying them.

## Smart links script (18 Dec 2026)

Every page loads `https://go.mysecure.homes/s.js` in its `<head>` (the FXN Affiliate Hub's smart links, served by a Cloudflare Worker). On a click it sends covered store links to the visitor's own country's store with the Hub's affiliate IDs and reports the click; it sets no cookie. Programmes are chosen on this website's record at https://affiliates.fxnstudio.com/admin, and clicks are under Clicks there. Removing the tag turns it off.
