# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Homeowners and renters researching and buying smart home security gear: cameras, video doorbells, smart locks, sensors, and alarms. They arrive from search for a guide or buying question ("how to install an outdoor camera," "best video doorbells") or for a specific brand/product, and are deciding what to buy and where.

## Product Purpose

MySecure.Homes helps people choose the right smart home security products, then compare current prices for that product across retailers (Amazon, Walmart, eBay, and others) in one place. It pairs plain-English editorial guides and reviews with a live product/brand/category catalog, and earns affiliate revenue when a reader clicks through to a retailer offer.

## Positioning

Most competing content in this space is single-retailer affiliate blogging. MySecure.Homes' mechanism is a maintained product catalog (managed in Strapi) that lets any brand or category page show real, current price comparisons across multiple retailers side by side, backed by genuine editorial guides rather than thin listicles.

## Operating Context

- Runs on this self-owned Astro + Tailwind build (started from the `semnal` theme) on the project's own server, moved from FreshStore. Images are served from Cloudflare R2.
- Articles (66 posts) are prerendered static content, edited in Strapi and exported at build time. Product, brand, and category pages are rendered on demand by the Node server, reading from `src/lib/db.ts`, an in-memory SQLite database loaded from `data/catalog.live.json`. Strapi publishes that file, so new prices go live without a deploy; `data/catalog.json` is the bundled fallback. Never edit either by hand.
- **Nothing Google has indexed may change**: existing URLs, slugs, and indexed titles must stay intact. This governs routes and content identity, not visual design.
- Brand data is uneven: ~134 brands, most carrying just one or a handful of tracked products; about a fifth have no direct retailer "offers" rows, only a direct link. Price range, retailer count, and category breakdowns must degrade gracefully (em dash, singular copy, hidden sections) rather than showing broken or empty UI when a brand has thin data.
- `/articles/` (archive) paginates all visible posts, 12 per page. `/brands/` lists all brands A–Z with a "most stocked" shortcut and live client-side filter. `/brands/[slug]` (the single/default brand template) is the brand page every brand gets unless something more specific exists for it.

## Capabilities and Constraints

- Astro 7 + Tailwind 4, `@astrojs/node` adapter (`mode: "standalone"`). Articles are static; brand/product/category pages have `export const prerender = false` and must stay server-rendered since they query the live catalog.
- Content collections (`astro:content`) back articles; `visiblePosts()` filters drafts/unpublished consistently.
- The visual system is documented in `DESIGN.md` ("One house, day and night", live since 1 Jan 2027).
- Ads run on full articles only, never on product, brand or category pages.
- SEO is load-bearing: canonical URLs, structured data (BreadcrumbList on brand pages), meta title/description patterns, and the sitemap integration all key off exact routes and slugs — redesign must not change routes, slugs, or break this metadata.

## Brand Commitments

- Name: MySecure.Homes. Tagline: "Smart home security, explained."
- The logo and its blue and orange-red stay.
- The six-stop walk around the home (door, locks, windows, yard, rooms, whole home) stays on the home page.
- Light and dark mode are equal: the same house by day and after dark. Typeface, colours and components are in `DESIGN.md`.

## Evidence on Hand

- Real content: 66 published articles with their own covers, 134 real brands and 416 tracked products with real prices and retailers, from the Strapi catalog (counts of 1 Jan 2027). No fabricated testimonials, reviews, or demo placeholder content should be introduced.
- The home scenes (house, entry, yard, room) are generated pictures. They set the mood and never pose as a real product, test or customer. Product photos are real.
- The site does not test products itself and says so; never claim that it does.
- Brand prices, product counts, stores and related brands are computed from real catalog data. Background, contacts, manuals and questions come from researched profiles in `src/data/brands/`, each fact with its source (since 17 Dec 2026).

## Product Principles

1. Editorial trust and price-comparison utility carry equal weight — these pages are not a conversion funnel at the expense of guide credibility, nor a content archive that ignores the shopping job.
2. Every brand/product data point shown must be real and come from the catalog; never invent prices, reviews, or counts.
3. SEO-indexed routes, slugs, and metadata are immovable; redesign changes presentation, not URL or content identity.
4. Design must degrade gracefully for thin-data brands (no offers, single product, no categories) — never render a broken or visibly empty section.
5. Preserve the accessibility and performance bar already set by the current build (self-hosted fonts, reduced-motion support, keyboard-operable filter/search).

## Accessibility & Inclusion

No product-specific requirement beyond standard WCAG AA, already a stated engineering bar for this repo (see AGENTS.md). The current implementation already respects `prefers-reduced-motion` and provides keyboard-operable controls (brand filter, pagination); the redesign must not regress either.
