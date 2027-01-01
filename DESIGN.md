---
name: "MySecure.Homes"
description: "One house, day and night: a walk around one home, in daylight or after dark"
colors:
  background: "#ffffff"
  background-wash: "#eaf3fc"
  foreground: "#22304a"
  heading: "#0d1f3c"
  muted: "#e0edf9"
  muted-foreground: "#50607c"
  border: "#c9dbee"
  border-strong: "#7f93b5"
  sky-left: "#82b6e8"
  sky: "#8fbfed"
  sky-right: "#95c4f0"
  primary: "#2459a6"
  primary-soft: "#dce8f9"
  brand: "#3871c1"
  brand-hover: "#2a5aa3"
  signal: "#cb3010"
  signal-hover: "#a5250a"
  signal-ink: "#c02e0f"
  door: "#f14624"
  photo-plate: "#eef4fc"
  ink: "#0d1f3c"
  white: "#ffffff"
  lamp: "#ffe3b0"
  dark-background: "#0a1836"
  dark-background-wash: "#0f2148"
  dark-surface: "#0e1f44"
  dark-card: "#152a55"
  dark-foreground: "#dbe5f5"
  dark-heading: "#f3f7ff"
  dark-muted: "#1c3465"
  dark-muted-foreground: "#a5b7d4"
  dark-border: "#2a4377"
  dark-border-strong: "#6682b5"
  dark-sky-left: "#042863"
  dark-sky: "#0a3579"
  dark-sky-right: "#0d3276"
  dark-primary: "#8fbaf7"
  dark-primary-soft: "#1d3963"
  dark-signal-ink: "#ff8d70"
  dark-photo-plate: "#dce7f6"
typography:
  display:
    fontFamily: "'Familjen Grotesk', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "clamp(2.75rem, 1rem + 5vw, 6rem)"
    fontWeight: 700
    lineHeight: 0.93
    letterSpacing: "-0.04em"
  page-title:
    fontFamily: "Familjen Grotesk"
    fontSize: "clamp(2.5rem, 1.4rem + 3.6vw, 4.5rem)"
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Familjen Grotesk"
    fontSize: "clamp(1.75rem, 1.3rem + 1.7vw, 2.75rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Familjen Grotesk"
    fontSize: "clamp(1.5rem, 1.25rem + 1vw, 2rem)"
    fontWeight: 700
  body:
    fontFamily: "Familjen Grotesk"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  control: "8px"
  circle: "50%"
  picture: "8px"
components:
  button-primary:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    padding: "0.5rem 1.5rem"
    height: "3rem"
  button-primary-hover:
    backgroundColor: "{colors.signal-hover}"
    textColor: "{colors.white}"
  pill:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.heading}"
    rounded: "{rounded.control}"
    padding: "0.4rem 1.15rem"
    height: "2.75rem"
  pill-hover:
    backgroundColor: "{colors.heading}"
    textColor: "{colors.background}"
  plate:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.white}"
    rounded: "{rounded.circle}"
    size: "2.75rem"
  plate-here:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.white}"
---

# Design System: MySecure.Homes

## Overview

**Creative North Star: "One House, Day and Night"**

The whole site is one house. In light mode it stands in daylight: blue sky, white wall, orange-red front door. In dark mode it is the same house after dark, with the porch light and windows lit. The mode switch changes the time of day, never the place or the layout.

The home page walks around that house in six numbered stops: door, locks, windows, yard, rooms, whole home. Most other pages open in the same sky and then become a plain wall, where reading and comparing prices come first. A product page is the plain wall from top to bottom.

**Key Characteristics:**

- Two complete modes, each with its own pictures
- Every page except a product page opens in the sky, under a transparent header
- Blue numbers for places in an order, door red for the one main action
- One corner everywhere: 8px
- One typeface, large tight headings, few lines

## Colors

Every shared colour is a token in `src/styles/global.css`, written as a `light-dark()` pair. The theme sets `color-scheme` on the root. A region that is always dark, such as the yard stop, sets `color-scheme: dark` on itself and gets the dark pairs.

### Primary

- **Sky** (#82b6e8 to #95c4f0 by day, #042863 to #0d3276 after dark; `--sky-left`, `--sky`, `--sky-right`): A left-to-right gradient sampled from the house pictures, so the page runs on into them. Page openings and the footer. Words on it use the heading ink, never the muted tone.
- **Number Blue** (#3871c1, `--brand`): Numbers, the current page or topic, ticked boxes.
- **Link Blue** (#2459a6 / #8fbaf7, `--primary`): Links, icons and focus rings on the wall.

### Secondary

- **Door Red** (#cb3010, hover #a5250a; `--signal`): The one main action. White text on it passes AA.
- **Signal Ink** (#c02e0f / #ff8d70, `--signal-ink`): Red as text.
- **Logo Red** (#f14624, `--door`): The logo's exact colour. Too light for small white text.

### Tertiary

- **Lamp** (#ffe3b0): Warm light, after dark only: the home page's number pins, the mode switch and hover on sky controls. Always with ink text.

### Neutral

- **Wall** (#ffffff / #0a1836, `--background`) and **Wash** (#eaf3fc / #0f2148, `--background-wash`): The page and its quiet panels.
- **Text** (#22304a / #dbe5f5), **Heading** (#0d1f3c / #f3f7ff), **Quiet Text** (#50607c / #a5b7d4).
- **Pale Blue** (#e0edf9 / #1c3465, `--muted`): Pills and round buttons at rest.
- **Hairline** (#c9dbee / #2a4377) and **Control Border** (#7f93b5 / #6682b5).
- **Photo Plate** (#eef4fc / #dce7f6, `--photo-plate`): The ground for store photos. They sit on white and multiply into it, so it stays light after dark. Text on it uses `--photo-plate-ink`.

### Named Rules

**The Front Door Rule.** Red marks the main action. If two things on a screen could be red, one of them becomes a pale pill. The locks stop is the exception: it is set on the door itself.

**The Same House Rule.** A scene always comes as a pair: day in light mode, night in dark mode. Never show a daylight picture in dark mode. The yard stop is the one scene that is night in both.

**The Cover Rule.** Article covers are pictures and keep the colours made for them. Topics have no colour of their own elsewhere.

## Typography

**Font:** Familjen Grotesk, self-hosted and variable (400 to 700), for everything.

### Hierarchy

- **Display** (700, clamp 2.75rem to 6rem, 0.93, -0.04em): The home page H1. The footer statement is nearly as large.
- **Home Headline** (700, clamp 2.25rem to 4.5rem, 0.98): The home page's section headings.
- **Page Title** (700, clamp 2.5rem to 4.5rem, 0.98, -0.035em): Every H1 in the sky. Article titles on a cover scale with it, up to 4.25rem, long ones 3.25rem; product titles sit on the wall, up to 3.5rem, or 2.375rem when longer than 60 characters (`.product-title`).
- **Headline** (700, `--text-h2`, 1.05, -0.035em; `.section-title`): Main section headings on every page except articles and legal pages.
- **Title** (700, `--text-2xl`): Headings in narrow columns and category buying advice. Product page sections (`.product-heading`) are one step smaller, `--text-3xl`, 22px to 28px.
- **Body** (400, 1rem or `--text-body`, 1.5 to 1.7): Openings are capped at about 38rem, running text at 65 characters.

### Named Rules

**The No Label Rule.** No small label sits above a heading. A category, brand or date goes in the line below the title.

**The Plain Heading Rule.** Headings are sentence case, in one colour. No uppercase labels, no single coloured word.

## Layout

The container is `--container-site` (90rem) with side margins of 1.25rem on phones, 1.5rem from 640px and 2.5rem from 1024px. Full-width sections pad themselves with `--edge`, so their content lines up with the header.

Each page except a product page starts with `PageSky`: breadcrumb, title and first lines, with an optional scene on the right 46% from 1024px and below the text on smaller screens. The white wall follows.

An article opens with its cover across the full site width, half on a paler sky and half on the wall. From 768px the title and description stand on the cover's empty left side, white or ink as `cover-focus.json` says, over a 30% veil of the opposite tone that ends before the products; on phones they stand above. The products hang at mid-height, with equal space above and below. Both are automatic: every build measures the covers (`scripts/cover-focus.mjs`), so a new article needs no setting. A photo cover without an empty side carries the same text over a nearly solid dark shade. The category is a label in the cover's top left corner; the author and date stand in the bottom left, on a small plate on phones. Beside the text, a 5rem round plate shows the reading time (`ReadingTime.astro`: its ring fills and its minutes count down while you read) above plain share icons (`ShareRail.astro`); both stay in view, and stand in a row above the text on phones.

Category pages and `/coupons` open without the sky, inside the site's width (`CategoryHeader.astro`). A product category stands on the bare wall, with one picture of the house framed beside the text and links to its sub-categories under it. An article topic (`panel`) sets text and picture on one pale Wash sheet of the same height on every topic. On phones the picture is a low strip below the text.

A product page has no background of its own: no sky and no filled panels, only hairlines. From 1024px the prices and stores stand in a right column (21rem, 24rem from 1280px) and stay in view while the left side scrolls; on phones they follow the photo. From 1280px each section has its heading in a 12rem column beside the text. The questions close the Description section. After the specifications come "Buy from" (every store, cheapest first, each price with its date) and then the price history.

Product grids have two columns on phones and four on desktop, so products come early. On phones the brand filter starts closed, page numbers shorten, and topic rows scroll sideways to both screen edges.

The home page is one house picture with six number pins, a sticky strip of the same six numbers, then the six stops. Each stop has its own layout: text on the wall beside the door, the door's red next to the window's pale blue, the yard at night, the room filling one side, and the alarm on solid blue.

## Elevation & Depth

Surfaces are flat. Cut-out devices cast a soft drop shadow on solid colour, and the pins cast one on the house. Menus, dialogs and the sticky header use `--elev-sm`, `--elev-md` and `--elev-lg`.

## Shapes

Everything with an edge has the same 8px corner (`--radius`): buttons, pills, search fields, text boxes, pictures, cards and panels. True circles stay circles: number badges, icon buttons, the reading ring, portraits and the mode switch. Full-width bands, divider lines and a photo that fills the edge of a card have no corner of their own; the card clips the photo.

A site-wide rule in `global.css` sets `border-radius: var(--radius) !important` on everything, followed by the list of exceptions. A new circle needs `!important` or the `.round` class; a new full-width band or one-sided line belongs in that list.

## Components

### Page opening

`src/components/PageSky.astro`. `scene` takes `entry`, `room`, `yard` or `house`, or a category name, and picks the day and night pair. The header is transparent over it until the page scrolls.

### Scenes

Generated pictures of one house: white walls, dark roof, orange-red door. Sources are in `src/assets/home`, ready-made sizes in `public/scenes`. Pages built on request must use `public/scenes`, because the image endpoint only serves article covers. A scene sets the mood; it never stands in for a real product, test or customer.

### Numbers

`.plate`, a blue circle with a white figure; `--plate` sets its size. Use it only for a real order or place. Inside `.is-here` it turns red. The figure is `aria-hidden` when the text beside it carries the meaning.

### Buttons

- **Main action:** `.button-primary`, red with white text.
- **Everything else:** `.pill` or `.button-quiet`, pale blue on the wall, white (by day) or ink (after dark) on the sky. Hover swaps ground and text.
- **On a solid red or blue field:** White with ink text.
- **Icon only:** `.icon-button`, a circle.
- **Focus:** A 2px outline in Link Blue, 2px away.

### Products

Photo on its plate, then title, then brand and category in one line, then price. The price sits at the bottom so a row lines up. A missing price leaves its line out. Use `ProductTile.astro`.

The product pages use `ProductCard.astro`: a hairline card with the photo on its plate, title, brand, the lowest price, the number of stores and a round arrow. Related products stand in a row of four (three on tablets, one and a bit on phones); popular products use `row`, the same card on its side. Price and store count follow the same rules as the product's own page.

Inside an article, `ArticleAmazonCard.astro` shows one recommended product: a hairline card with the photo on its plate at the left (on top when narrow), title, check-marked features, a "Worth knowing" note, the red Amazon button and the affiliate disclosure. Its classes start with `amazon-card-`, so the product page's rules never reach it.

### Coupons

`/coupons` has three groups of codes (`couponGroups` in `src/lib/coupon-rules.ts`): security and smart home as rows with a logo, then tools and the home in a tighter grid (`compact`) with the logo on a white plate above each store's name, where a phone shows five stores and a button for the rest. `/coupons` shows each store once (`CouponStores.astro`). A code is a ticket on Wash: the code large on top, a dashed tear line with two notches, and a stub with what it gives, its end date and one button that copies the code and opens the store. Words that every ticket of a store shares stand beside its name instead. A store's only ticket lies on its side on desktop. Offers without a code are plain link rows under their store, in two columns from 1024px. Under a store's codes stand their limits, and below the lists come products of the brands with a code, a price check, store rules in a table and questions; the facts live in `src/config/couponStoreFacts.ts`. On phones each table row becomes a short block. Product pages keep the short rows of `CouponList.astro`.

### Guides

Cover, title, then category, date and reading time in one line. Use `PostCard.astro`.

### Forms

Text boxes have a Control Border outline. Choices are rows with an icon and a radio. Tick boxes are drawn in CSS so they follow the mode.

### Top bar

The product menu builds itself from the catalog (`src/config/siteMenu.ts`): the five main categories with the most products, the biggest first, then Guides and Coupons. The phone menu and the footer list every main category. Never add a category by hand.

### Mode switch

A round-ended switch: a sun on white by day, a moon on a lamp-coloured disc after dark. The choice is kept in `localStorage`; without one the site follows the device.

### Footer

The sky again, with the statement, topic pills and links. It ends at the roof of the house, by day or by night.

### Tables

Article tables have a dark header row, wash stripes and hairlines, and scroll sideways inside their own box on phones.

## Do's and Don'ts

### Do:

- **Do** use a token for every colour and check both modes.
- **Do** use one red action per screen.
- **Do** use the real photo of a product whenever the text is about that product.
- **Do** keep text contrast at 4.5:1 or more, also on the sky and on pictures.
- **Do** honour `prefers-reduced-motion`.

### Don't:

- **Don't** put a small label above a heading.
- **Don't** give one element its own corner size; use `--radius`, a circle, or none.
- **Don't** let a generated scene pose as a real product or test.
- **Don't** put a card inside a card, or a coloured stripe on one side of a box.
- **Don't** add a second typeface, moving tickers or auto-playing strips.
