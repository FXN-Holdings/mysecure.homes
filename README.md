# mysecure.homes

Migrating **mysecure.homes** off FreshStore onto a self-owned Astro build, keeping every indexed URL intact.

This repository currently holds the **migration work** — the source export, the site analysis, and the tooling that
turns both into theme-ready content. The Astro site itself lands here next.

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
| Output | Static `dist/` — no server, no port |
| Hosting | **Cloudflare Pages** |
| Images | **Cloudflare R2** behind `media.mysecure.homes` |
| Product data | **AtroPIM** (`pim.fxnstudio.com`), exported to JSON at build time |
| Forms | Pages Function + Resend |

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
  --author-name "..." --author-role "..."
```

### Two things block step 3 today

1. **Cover images.** The theme validates front matter with Zod and `cover` is required, so **no post compiles
   without one**. Covers only exist on the live site, so step 2 must complete first.
2. **The byline.** No author column exists in any CSV, and the theme requires `{name, role}`. A real named author is
   also an E-E-A-T requirement here — Google treats home security as YMYL content.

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
