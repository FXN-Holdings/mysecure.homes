---
name: "MySecure.Homes"
description: "Locksmith's keyway chart for home security equipment"
colors:
  card-stock: "#f5f0e8"
  black-type: "#1a1a1a"
  brass: "#b08d57"
  brass-text: "#6b5829"
  diagram-panel: "#ece6d8"
  rule-light: "#d4cbbe"
  dark-ground: "#101f23"
  dark-type: "#e5efea"
  dark-heading: "#f6f6ec"
  dark-brass: "#c9a86c"
  dark-panel: "#1e1a14"
  dark-rule: "#a09484"
  dark-rule-light: "#3d3429"
  site-background: "#faf7f1"
  site-foreground: "#243835"
  site-primary: "#006758"
  brand-green: "#095e53"
  signal: "oklch(0.565 0.2 33)"
typography:
  display:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "clamp(2.25rem, 4.5vw, 3.25rem)"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  section-heading:
    fontFamily: "Inter"
    fontSize: "clamp(1.75rem, 3vw, 2.5rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  chart-label:
    fontFamily: "Inter"
    fontSize: "0.72rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.08em"
  link:
    fontFamily: "Inter"
    fontWeight: 650
    fontSize: "0.92rem"
  body:
    fontFamily: "Inter"
    fontSize: "0.94rem"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  all: "0"
spacing:
  section-margin: "clamp(3rem, 6vw, 5rem)"
  hero-gap: "clamp(2rem, 4vw, 4rem)"
  hero-padding: "clamp(2.5rem, 5vw, 4.5rem)"
  grid-gap: "clamp(1.5rem, 3vw, 2.5rem)"
components:
  cta-button:
    backgroundColor: "{colors.site-foreground}"
    textColor: "{colors.site-background}"
    padding: "0.85rem 1.4rem"
    rounded: "{rounded.all}"
  cta-button-hover:
    backgroundColor: "{colors.site-foreground}"
---

# Design System: MySecure.Homes

## Overview

**Creative North Star: "The Locksmith's Keyway Chart"**

This homepage is a compatibility reference, not a magazine cover, product grid, or editorial splash. It answers "what does your entry need?" the way a locksmith's keyway chart answers "what key fits this lock": dense, typographic, brass-accented on warm card stock, with heavy rules dividing chart sections the way keyway charts divide brand series. Every section reads like turning to the next plate of a reference manual.

The world is scoped to the `.keyway` class on the homepage main element, sitting inside the site's existing global token system (linen/petrol palette, teal primary, Inter sitewide). The keyway world overrides the ground color, type color, and accent to its own warm-stock brass palette while inheriting the global font stack and square-corner enforcement.

**Key Characteristics:**
- Warm card-stock ground with black type and a single brass accent
- Heavy 2px black rules as section dividers, light 1px rules as column/row dividers
- Dense condensed uppercase labels with wide tracking for chart regions
- SVG cross-section line diagram with brass-annotated product positions
- Tabular, reference-card density in comparison grids
- One authored motion moment (diagram reveal), respecting reduced motion
- No photographs in the hero; the mechanism itself (the compatibility check) is the opening

## Colors

The homepage palette is warm reference-card stock. Brass is the single accent color, used sparingly for active markers, decorative dots, leader lines, focus rings, selection highlights, and functional links.

### Primary
- **Card Stock** (#f5f0e8): The homepage ground, warmer than the site's default linen (#faf7f1). Scoped to `.keyway`.
- **Black Type** (#1a1a1a): All body copy, headings, and heavy rules on the homepage.
- **Brass** (#b08d57): Decorative dots, SVG leader-line endpoints, details markers, guide ordinals, focus rings, and `::selection` tint. Never used for body text.
- **Brass Text** (#6b5829): Darkened brass for text links and SVG labels, meeting 5:1 contrast on the card-stock ground.

### Neutral
- **Diagram Panel** (#ece6d8): Tinted inset background for the SVG figure and equipment row hover states.
- **Heavy Rule** (#1a1a1a): 2px solid rules at the top of sections (chart index, compatibility grid, section headings, funding).
- **Light Rule** (#d4cbbe): 1px solid rules between columns, rows, and accordion items.

### Dark Mode
- **Type** (#e5efea): Body text in dark mode.
- **Headings** (#f6f6ec): Headline color in dark mode.
- **Dark Brass** (#c9a86c): Brass accent and brass-text merge to a single value in dark mode.
- **Dark Panel** (#1e1a14): Diagram panel background in dark mode.
- **Dark Rules** (#a09484 heavy, #3d3429 light): Rule colors in dark mode.

### Named Rules
**The Single Accent Rule.** One accent color (brass) across the entire homepage. No secondary accent, no gradient fills, no teal primary leak from the site's global tokens into the keyway world.

**The Brass-for-Function Rule.** Brass marks interactive or annotative elements only: dots, leader lines, focus rings, link text, SVG labels, details markers, `::selection`, and CTA arrows. It never fills a background area or colors body text.

## Typography

**Display / Body / Label Font:** Inter (self-hosted variable, woff2), the sole typeface for headings, body, labels, the wordmark, and SVG annotations.

### Hierarchy
- **Display** (800, clamp 2.25-3.25rem, line-height 1.05, tracking -0.03em): The homepage h1 only, capped at 16ch. Text-wrap balanced.
- **Section Heading** (700, clamp 1.75-2.5rem, line-height 1.1, tracking -0.025em): Section h2 elements, each preceded by a 2px heavy rule. Text-wrap balanced.
- **Guide Title** (700, 1.35rem, line-height 1.15, tracking -0.02em): Buying guide h3 headings.
- **Chart Label** (700, 0.72rem, uppercase, tracking 0.08em): Compatibility column labels, chart-index navigation links, diagram stamp caption. The reference-card texture depends on these staying small, uppercase, and widely tracked.
- **SVG Label** (700, 10px, uppercase, tracking 0.1em): Annotated product-position labels in the cross-section diagram (CAMERA, DOORBELL, LOCK, SENSOR).
- **Link** (650, 0.84-0.92rem): All brass-text links. Underlined with 0.22em offset; hover thickens underline to 2px.
- **Body** (400, 0.88-0.94rem, line-height 1.6): Paragraphs and findings, capped at 36-62ch depending on context.
- **Guide Ordinal** (700, 0.78rem, tabular-nums): Numbered guide prefixes in brass.

### Named Rules
**The Chart-Label Rule.** Anywhere a region label or category name appears at the top of a column, row, or section, it is set in uppercase Inter 700 at 0.72-0.78rem with 0.08em tracking. This is the reference-card texture; breaking it breaks the world.

## Layout

The homepage container is `min(100% - 2rem, 77rem)` centered with 1rem top margin and 4rem bottom margin.

- **Hero:** Two equal columns (1fr 1fr) with a fluid gap (clamp 2-4rem) and fluid vertical padding (clamp 2.5-4.5rem). Left: headline, subtitle, CTA. Right: SVG diagram in a tinted panel. On mobile (below 760px): single column, diagram moves above copy.
- **Compatibility Grid:** Four equal columns with a 2px heavy top rule. Each column separated by 1px light vertical rules. Collapses to 2 columns below 760px, 1 column below 440px.
- **Buying Guides:** Three equal columns with a fluid gap (clamp 1.5-2.5rem). Collapses to single column below 760px.
- **Equipment Rows:** Tabular rows with a fixed 14rem name column, flexible detail column, and auto arrow column. Detail column hidden below 760px.
- **About:** Two equal columns with a fluid gap (clamp 2-4.5rem). Single column below 760px.
- **Spec Notes (Accordion):** Max-width 54rem, full-width details elements divided by light rules.

Breakpoints: 760px (mobile collapse for all major grids), 440px (compatibility grid final collapse).

## Elevation & Depth

No shadows on the homepage. Depth is communicated entirely through tonal layering: the diagram panel (#ece6d8) sits visually inset on the card-stock ground (#f5f0e8), and equipment rows gain the panel background color on hover. The heavy/light rule system creates visual hierarchy without elevation.

## Shapes

Square corners enforced sitewide with `*, *::before, *::after, ::backdrop { border-radius: 0 !important; }`. All Tailwind radius tokens are set to 0. No rounded elements appear anywhere on the homepage or the site. The reference-card world requires this: rounded corners would contradict the chart/manual metaphor.

Brass dots (7px circles on the compatibility grid) are the sole rounded shape, and they are decorative markers, not containers.

## Components

### CTA Button
Solid dark rectangle (foreground color on background color). Inter 700 at 1rem, padding 0.85rem by 1.4rem, no border-radius. Brass-colored arrow character. Hover reduces opacity to 0.88. Focus-visible: 3px brass outline with 3px offset.

### Chart Index Navigation
Horizontal flex bar of uppercase links (Inter 700, 0.78rem, 0.08em tracking). Bordered top by a 2px heavy rule and bottom by a 1px light rule. Links are foreground-colored at 70% opacity; hover raises to full opacity. No underlines, no pills, no background highlights.

### Compatibility Column
Stacked vertically within a grid cell: brass dot (7px), uppercase label, body-sized finding (capped at 26ch), and a brass-text underlined link. Columns separated by 1px vertical light rules. The first column has no left rule.

### Equipment Row
Three-column grid row (14rem / 1fr / auto). Name in Inter 700 at 1.05rem, detail at 0.9rem and 70% opacity, arrow in brass and hidden by default. Hover: panel background slides in, arrow fades to visible. Rows separated by light rules. No underline on the row link.

### Spec-Note Accordion
Native `<details>` / `<summary>` elements. Summary in Inter 700 at 1.08rem. Marker color overridden to brass. Body text at 0.94rem, max 58ch. Followed by a brass-text underlined link. Items separated by light rules.

### Text Link (Brass)
Inter 650 at 0.84-0.92rem, colored in brass-text (#6b5829), underlined with 0.22em text-underline-offset. Hover thickens underline to 2px. Used consistently across compatibility columns, buying guides, equipment catalog link, troubleshooting links, about section links, and funding links.

### SVG Diagram (Entry-Point Reference)
Front door elevation drawn in currentColor strokes. Four product positions annotated with brass-filled circles, dashed brass leader lines (stroke-dasharray 4 3), and uppercase brass-text labels. The figure sits inside a tinted panel (#ece6d8) with a stamped uppercase caption. Diagram enters with a reveal animation (opacity + translateY + blur clearing, 0.7s ease-out, 0.15s delay). Reduced motion disables the animation entirely.

### Browser Surfaces
- `::selection` within `.keyway`: brass-tinted at 30% opacity (oklch 0.72 0.1 70)
- `:focus-visible` on links, summaries, and details: 3px brass outline with 3px offset
- Guide ordinals: `tabular-nums` font-variant-numeric
- Details marker: brass-colored

## Do's and Don'ts

### Do:
- **Do** use the brass accent (#b08d57 light, #c9a86c dark) exclusively for functional and annotative markers (dots, leader lines, focus rings, link text, SVG labels, `::selection`), never as a background fill.
- **Do** set every region label and category name in uppercase Inter 700 at 0.72-0.78rem with 0.08em tracking.
- **Do** divide major sections with a 2px heavy rule (#1a1a1a) at the top; divide columns, rows, and items with a 1px light rule (#d4cbbe).
- **Do** keep body text capped between 36ch and 62ch, depending on the section's reading width.
- **Do** respect `prefers-reduced-motion` by disabling all animation, including the diagram reveal.
- **Do** keep the homepage world scoped to `.keyway` on the main element so it does not leak into the global site tokens.

### Don't:
- **Don't** introduce a second accent color, gradient, or background fill beyond the brass/card-stock/panel palette.
- **Don't** use rounded corners anywhere; the sitewide square-corner enforcement is a design invariant, not a default to override.
- **Don't** add photographs to the hero or any section header; the cross-section diagram is the visual anchor, not a mood photograph.
- **Don't** use the site's teal primary (#006758) or brand green (#095e53) inside the keyway world; the brass palette replaces them on this surface.
- **Don't** add box shadows or elevation; the homepage uses tonal layering and rules for all visual hierarchy.
