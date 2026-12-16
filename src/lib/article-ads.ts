/**
 * Splits an article body at a section break near its middle, so a mid-body ad sits between two
 * sections instead of interrupting one.
 *
 * Both halves are meant to go back into a single `.article-body` element: the reading-progress,
 * FAQ-accordion and list-styling scripts in the article template look the body up with
 * `querySelector` (singular), so a second wrapper would leave everything after the ad outside
 * the element they find.
 *
 * Splits on a top-level `<h2>`, which is what rendered article markdown gives: the wrappers the
 * template adds around tables and product boxes contain no headings.
 */
export function splitForMidBodyAd(
  html: string,
  { minHeadings = 4 }: { minHeadings?: number } = {},
): { before: string; after: string } {
  const headings = [...html.matchAll(/<h2\b[^>]*>/g)];
  // A short article has no room for another unit: it would land within a screen or two of the
  // in-content slot above it.
  if (headings.length < minHeadings) return { before: html, after: "" };

  // Never the first or last heading: directly under the contents list the ad doubles up with the
  // in-content slot, and just above the footer it earns almost nothing.
  const candidates = headings.slice(1, -1);
  if (candidates.length === 0) return { before: html, after: "" };

  const middle = html.length / 2;
  const at = candidates.reduce((best, heading) =>
    Math.abs((heading.index ?? 0) - middle) < Math.abs((best.index ?? 0) - middle) ? heading : best,
  );
  const index = at.index ?? 0;
  return { before: html.slice(0, index), after: html.slice(index) };
}
