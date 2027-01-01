---
name: "MySecure.Homes"
description: "House numbers: a numbered walk around the home, in the logo's blue and orange-red"
colors:
  background: "#ffffff"
  background-wash: "#eef4fc"
  foreground: "#22304a"
  heading: "#0f1f3d"
  muted: "#e4ecf8"
  muted-foreground: "#50607c"
  border: "#cfdcee"
  border-strong: "#7f93b5"
  primary: "#2459a6"
  primary-soft: "#dce8f9"
  brand: "#3871c1"
  brand-hover: "#2a5aa3"
  door: "#f14624"
  signal: "#d23413"
  signal-ink: "#c02e0f"
  footer: "#122a52"
  ink: "#0f1f3d"
  white: "#ffffff"
  dark-background: "#0c1729"
  dark-surface: "#12203a"
  dark-card: "#1a2b49"
  dark-foreground: "#dbe5f5"
  dark-heading: "#f4f8ff"
  dark-muted: "#223757"
  dark-muted-foreground: "#a5b7d4"
  dark-border: "#2b3f61"
  dark-border-strong: "#5f79a6"
  dark-primary: "#8fbaf7"
  dark-primary-soft: "#1d3963"
  dark-signal-ink: "#ff8d70"
  dark-wall: "#1b3b70"
typography:
  display:
    fontFamily: "Overpass, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "clamp(2.6rem, 1.3rem + 3.1vw, 4.25rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Overpass"
    fontSize: "clamp(1.75rem, 1.3rem + 1.7vw, 2.75rem)"
    fontWeight: 800
  page-title:
    fontFamily: "Overpass"
    fontSize: "clamp(1.75rem, 1.55rem + 1vw, 2.25rem)"
    lineHeight: 1.15
  title:
    fontFamily: "Overpass"
    fontSize: "clamp(1.375rem, 1.25rem + 0.6vw, 1.75rem)"
    lineHeight: 1.25
  body:
    fontFamily: "Overpass"
    fontSize: "clamp(1rem, 0.964rem + 0.18vw, 1.0625rem)"
    fontWeight: 400
    lineHeight: 1.65
rounded:
  all: "0"
components:
  button-wall:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    padding: "0.95rem 1.5rem"
    rounded: "{rounded.all}"
  button-wall-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
  plate:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.white}"
    width: "3.5rem"
  plate-here:
    backgroundColor: "{colors.door}"
    textColor: "{colors.white}"
---

# Design System: MySecure.Homes

## Overview

**Creative North Star: "House Numbers"**

The site is a walk around a home. Blue enamel street-number plates mark six stops, from the front door to the whole-home alarm, and an orange-red front door opens the page. Both colours come straight from the logo. Around them the site stays quiet: white or midnight ground, plain Overpass, hairline rules, and real photographs of devices.

Reading comes first. Each stop pairs one large device photo with a short explanation, two or three guides and one link to compare products.

**Key Characteristics:**

- Logo blue and logo orange-red, on cool white or midnight blue
- Numbered plates for places and position, never as decoration
- Real device cut-outs on flat pale-blue (light) or deep-blue (dark) fields
- One typeface, square corners, hairline rules
- One dark "after sunset" stop on the homepage, in both themes

## Colors

Every colour is a token in `src/styles/global.css`, written as a `light-dark()` pair. The theme sets `color-scheme` on the root. A region that is always dark sets `color-scheme: dark` on itself and gets the dark pairs; the footer and the yard stop do this.

### Primary

- **Enamel Blue** (#3871c1, `--brand`): The homepage wall, plates and solid buttons. White text passes AA on it.
- **Link Blue** (#2459a6 light, #8fbaf7 dark, `--primary`): Links, active navigation, focus rings and icons.
- **Pale Enamel** (#dce8f9 light, #1d3963 dark, `--primary-soft`): Photo fields, icon marks and highlighted rows.

### Secondary

- **Front Door** (#f14624, `--door`): The logo's exact orange-red, for the door and the current plate. White on it is 3.7:1, so it carries large numerals only.
- **Signal** (#d23413, `--signal`): A deeper orange-red for small white text.
- **Signal Ink** (#c02e0f light, #ff8d70 dark, `--signal-ink`): Orange-red as text.

### Neutral

- **Ground** (#ffffff / #0c1729) and **Wash** (#eef4fc / #12203a, `--background-wash`): Page and alternate bands.
- **Text** (#22304a / #dbe5f5), **Heading** (#0f1f3d / #f4f8ff), **Quiet Text** (#50607c / #a5b7d4).
- **Hairline** (#cfdcee / #2b3f61) and **Control Border** (#7f93b5 / #5f79a6).
- **Footer** (#122a52): The same in both themes.
- **Photo grounds** (`--tile-from`, `--tile-to`, `--photo-plate`): Store photos sit on white and multiply into these, so they stay light in both themes and only dim in dark. Text on them uses fixed dark inks.

### Named Rules

**The You-Are-Here Rule.** Orange-red means the front door or the visitor's current place. It is not a general accent.

**The One Blue Rule.** Topics do not have their own colours; the icon tells them apart. Article covers are pictures and keep the colours made for them.

## Typography

**Font:** Overpass, self-hosted and variable, for everything.

### Hierarchy

- **Display** (800, clamp 2.6rem to 4.25rem, 0.98, -0.04em): The homepage H1 only.
- **Headline** (800, clamp 1.75rem to 2.75rem): Homepage section headings.
- **Page Title** (`--text-h1`) and **Title** (`--text-h2`): Every other page.
- **Lead** (500, clamp 1.25rem to 1.75rem, 34ch): The sentence that says what the site is for.
- **Body** (400, `--text-body`, 1.55 to 1.65): Capped at 44 to 62 characters.

## Layout

The container is `--container-site` (83rem). Homepage stops 1 to 3 are the ways in, framed as one block: the front door at full height, the locks and the windows stacked beside it, each plate hung on the seam between photo and text. From 900px to 1179px the front door sits on top with the other two below. Stop 4 runs full width with photo and text side by side. Stops 5 and 6 are the indoor part, framed as one block with the plates on the seams again: the cameras on Pale Enamel beside plain text, then the alarm devices hung on an Enamel Blue wall, like the porch at the top of the page. Photo and text swap sides between the two. Below 900px everything is one column, photo above text.

The street strip of six plates sticks below the header on the homepage and marks the current stop. Any anchor target leaves room for the header and the strip.

## Elevation & Depth

Surfaces are flat. Device cut-outs carry a soft drop shadow so they sit on their field. Menus, dialogs and the sticky header use `--elev-sm`, `--elev-md` and `--elev-lg`.

## Shapes

Square corners everywhere, enforced site-wide with `border-radius: 0 !important`. The plate is slightly taller than wide (1 : 1.12), with a white line inside the edge and a fixing screw at top and bottom.

## Components

### House-number plate

`.plate` with `--plate` for its size. White tabular numeral, weight 800. Inside a `.is-here` parent it turns orange-red. The number is `aria-hidden`; the heading or link beside it carries the meaning. Numbered steps on other pages use the same plate at 2.25rem.

### Front door

An SVG door on the blue wall with a floodlight, doorbell and lever lock. Each device wears its stop number and links to that stop. In dark mode the porch light is on.

### Buttons

- **On the wall:** White with ink text; hover swaps to ink with white text.
- **Elsewhere:** Enamel Blue fill with white text; the second choice is a hairline outline.
- **Focus:** A 2 to 3px outline, Link Blue on the page and white on the wall.

### Top bar

The product menu builds itself from the catalog (`src/config/siteMenu.ts`): every main category with products, the biggest first, then Guides. Never add a link by hand. A seventh category goes under More.

### Mode switch

A wall light switch: a plate with two screws and a rocker. Up is light, down is dark, and the pressed half is Enamel Blue.

### Guide lists

Semibold titles between hairlines. Hover turns them Link Blue with an underline.

### Topic tiles

Shared hairlines, an icon on Pale Enamel, name and guide count. The current topic is a solid blue tile.

### Tables and contents panel

Article tables have an ink header bar (Pale Enamel's dark pair in dark mode), wash stripes and a soft-blue row hover. The contents panel is a flat wash block.

## Do's and Don'ts

### Do:

- **Do** use a token for every colour, so both themes follow.
- **Do** use plates only where the number is a real place in an order.
- **Do** pair each explanation with a photo of the actual device.
- **Do** honour `prefers-reduced-motion`.

### Don't:

- **Don't** set small text in white on Front Door (#f14624); use Signal (#d23413).
- **Don't** round corners or add a second typeface.
- **Don't** give a topic its own colour.
- **Don't** add moving tickers or auto-playing strips.
