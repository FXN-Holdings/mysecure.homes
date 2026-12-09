# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Homeowners and renters researching and buying smart home security gear: cameras, video doorbells, smart locks, sensors, and alarms. They arrive from search for a guide or buying question ("how to install an outdoor camera," "best video doorbells") or for a specific brand/product, and are deciding what to buy and where.

## Product Purpose

MySecure.Homes helps people choose the right smart home security products, then compare current prices for that product across retailers (Amazon, Walmart, eBay, and others) in one place. It pairs plain-English editorial guides and reviews with a live product/brand/category catalog, and earns affiliate revenue when a reader clicks through to a retailer offer.

## Positioning

Most competing content in this space is single-retailer affiliate blogging. MySecure.Homes' mechanism is a maintained product catalog (synced from AtroPIM) that lets any brand or category page show real, current price comparisons across multiple retailers side by side, backed by genuine editorial guides rather than thin listicles.

## Operating Context

- Being migrated off a legacy platform (FreshStore) onto this self-owned Astro + Tailwind build (the `semnal` theme), on the project's own server (not Cloudflare Pages).
- Articles (64 posts, median ~880 words) are prerendered static content. Product, brand, and category pages are rendered on demand by the Node server, reading from `src/lib/db.ts`, an in-memory SQLite database loaded from `data/catalog.json` (synced from AtroPIM/`pim.fxnstudio.com`; never hand-edited).
- **Nothing Google has indexed may change**: existing URLs, slugs, and indexed titles must stay intact through this migration. This governs routes and content identity, not visual design.
- Brand data is uneven: ~134 brands, most carrying just one or a handful of tracked products; about a fifth have no direct retailer "offers" rows, only a direct link. Price range, retailer count, and category breakdowns must degrade gracefully (em dash, singular copy, hidden sections) rather than showing broken or empty UI when a brand has thin data.
- `/articles/` (archive) paginates all visible posts, 12 per page. `/brands/` lists all brands A–Z with a "most stocked" shortcut and live client-side filter. `/brands/[slug]` (the single/default brand template) is the brand page every brand gets unless something more specific exists for it.

## Capabilities and Constraints

- Astro 7 + Tailwind 4, `@astrojs/node` adapter (`mode: "standalone"`). Articles are static; brand/product/category pages have `export const prerender = false` and must stay server-rendered since they query the live catalog.
- Content collections (`astro:content`) back articles; `visiblePosts()` filters drafts/unpublished consistently.
- An existing, coherent editorial "newsroom" visual system already exists in code (oklch design tokens, hairline rules, eyebrow labels, category chips, story tiles) — see Brand Commitments. No DESIGN.md documents it yet.
- SEO is load-bearing: canonical URLs, structured data (BreadcrumbList on brand pages), meta title/description patterns, and the sitemap integration all key off exact routes and slugs — redesign must not change routes, slugs, or break this metadata.

## Brand Commitments

- Name: MySecure.Homes. Tagline: "Smart home security, explained."
- Typeface is Inter sitewide (self-hosted, explicitly confirmed — not to be flagged as an "overused font" issue). Display and mono faces are also Inter in the current system.
- Light/dark theme support via `data-theme` and `prefers-color-scheme`, with a full oklch token set already defined in `src/styles/global.css` for background/surface/foreground/muted/primary/border tiers plus category accent colors (hot, lime, violet-glow, global, ai, market, ev, science, startup).
- Editorial visual language already established: eyebrow labels (uppercase mono, wide tracking), hairline section rules, boxless "story" tiles (no card chrome — image + hairline do the framing), pill-shaped filter/category chips, `button-primary`/`button-quiet` styles, and a reveal-on-scroll motion system that respects `prefers-reduced-motion`.

## Evidence on Hand

- Real content: 64 published articles with real cover images, ~134 real brands and their real tracked products, prices, and retailers, synced from the live AtroPIM catalog. No fabricated testimonials, reviews, or demo placeholder content should be introduced.
- Per-brand FAQ copy, stat strip (products tracked, categories, price range, retailers compared), and related-brands are computed from real catalog data, not hand-written per brand — this pattern should be preserved rather than replaced with static copy.

## Product Principles

1. Editorial trust and price-comparison utility carry equal weight — these pages are not a conversion funnel at the expense of guide credibility, nor a content archive that ignores the shopping job.
2. Every brand/product data point shown must be real and come from the catalog; never invent prices, reviews, or counts.
3. SEO-indexed routes, slugs, and metadata are immovable; redesign changes presentation, not URL or content identity.
4. Design must degrade gracefully for thin-data brands (no offers, single product, no categories) — never render a broken or visibly empty section.
5. Preserve the accessibility and performance bar already set by the current build (self-hosted fonts, reduced-motion support, keyboard-operable filter/search).

## Accessibility & Inclusion

No product-specific requirement beyond standard WCAG AA, already a stated engineering bar for this repo (see AGENTS.md). The current implementation already respects `prefers-reduced-motion` and provides keyboard-operable controls (brand filter, pagination); the redesign must not regress either.
