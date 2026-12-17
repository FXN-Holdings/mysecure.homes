/**
 * Places in-article ads in an article's HTML, at build time.
 *
 * An ad only ever goes at a section break: after a section's last paragraph, before the next heading.
 * It is never put inside a section, beside a product box (its retailer links invite mis-clicks), or at
 * or after the closing FAQ and resources sections, which page scripts rebuild from their siblings.
 */

/** Words read, opening included, before the first ad. */
const FIRST_AFTER = 200;
/** Fewest words between two ads, about two phone screens. */
const MIN_GAP = 350;
/** One ad per this many words, up to MAX_ADS. */
const WORDS_PER_AD = 400;
const MAX_ADS = 4;
/** Words needed between an ad and a product box, on either side. */
const PRODUCT_CLEARANCE = 40;

const CLOSING = /^(faqs?|frequently asked questions|useful resources|sources?)$/i;
/** Headings that continue the section before them: an ad would split a pair or a run of steps. */
const CONTINUES = /^(pros|cons|step ([2-9]|\d\d))\b/i;
const CONTAINER = /<(\/?)(?:div|section|aside|article|details|figure|blockquote|table|ul|ol)\b[^>]*>/g;

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const words = (html: string) => text(html).split(" ").filter(Boolean).length;

/** True when the end of `html` is not inside an open container. */
const atTopLevel = (html: string) =>
  [...html.matchAll(CONTAINER)].reduce((depth, m) => depth + (m[1] ? -1 : 1), 0) === 0;

/** Offsets in `rest` where an ad goes. `intro` is the opening shown above the contents list. */
export function adPositions(intro: string, rest: string): number[] {
  const h2s = [...rest.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].filter((m) => text(m[1]));
  const headings =
    h2s.length > 1
      ? h2s
      : [...rest.matchAll(/<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/g)].filter((m) => text(m[1]));
  const closing = [...rest.matchAll(/<h[2-6]\b[^>]*>([\s\S]*?)<\/h[2-6]>/g)].find((m) =>
    CLOSING.test(text(m[1])),
  );
  const end = closing?.index ?? rest.length;
  const total = words(intro) + words(rest.slice(0, end));

  const candidates = headings
    .filter((m) => !CONTINUES.test(text(m[1])))
    .map((m) => m.index)
    .filter((at) => {
      if (at >= end || !atTopLevel(rest.slice(0, at))) return false;
      const before = rest.slice(0, at);
      const lastBox = before.lastIndexOf('class="product-box"');
      if (lastBox >= 0) {
        const boxEnd = before.indexOf("</aside>", lastBox);
        if (words(before.slice(boxEnd)) < PRODUCT_CLEARANCE) return false;
      }
      const nextBox = rest.indexOf('<aside class="product-box"', at);
      return nextBox < 0 || words(rest.slice(at, nextBox)) >= PRODUCT_CLEARANCE;
    })
    .map((at) => ({ at, read: words(intro) + words(rest.slice(0, at)) }));

  const count = Math.min(MAX_ADS, Math.max(1, Math.floor(total / WORDS_PER_AD)));
  const gap = Math.max(MIN_GAP, (total - FIRST_AFTER) / count);
  const chosen: { at: number; read: number }[] = [];
  for (const candidate of candidates) {
    if (chosen.length === count) break;
    const last = chosen.at(-1);
    if (last ? candidate.read - last.read >= gap : candidate.read >= FIRST_AFTER) chosen.push(candidate);
  }
  return chosen.map(({ at }) => at);
}

export function insertArticleAds(intro: string, rest: string, ad: string): string {
  return adPositions(intro, rest).reduceRight(
    (html, at) => html.slice(0, at) + ad + html.slice(at),
    rest,
  );
}
