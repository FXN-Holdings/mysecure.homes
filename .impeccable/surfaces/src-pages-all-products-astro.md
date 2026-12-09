---
version: 1
slug: "src-pages-all-products-astro"
primary_target: "src/pages/all-products.astro"
related_targets: []
---

Scope: /all-products/ (src/pages/all-products.astro). Mode: Operate (browse and filter the catalog, then open a product to compare prices).
Audience/job: shoppers narrowing 373 products by category, brand and price, then clicking through to a product's price comparison. Constraints: route, query params (category[], brand[], sort, page), canonical, schema and hub content stay; filters work without JS.

## Direction contract
THESIS: The catalog is entered through its categories, not a filter sidebar. A colour-coded category mosaic is the primary control; it refuses the left-rail-plus-grid default.
OWN-WORLD: Site tokens and Inter only. Each top category owns one accent from the existing palette (startup, market, ai, violet-glow, ev, science, hot); its tile is a 9% tint of that accent, and the same hue marks the category dot on every card and active chip. Product photos sit on white frames; hairlines, pill controls.
STORY: The visitor sees what the catalog holds and what each part costs, picks a category or brand, scans 2-line product names with lowest price and store count, and opens a product.
FIRST VIEWPORT: Breadcrumb, H1 left with the intro right at desktop; below, a 5-column, 2-row mosaic (largest category 2x2) with counts, price ranges and a product photo per tile; the sticky toolbar (Category, Brand, Sort pills, result count) begins at the fold.
FORM: Category mosaic + grid, option 3 of 7 on my ranked list (dealt second). seed:625495c6e8375786
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
