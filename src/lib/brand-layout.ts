import type { BrandProfile } from "@/lib/brand-profiles";

/**
 * Which page a brand gets. The choice follows what there is to show, so the order of the page suits the brand:
 *   single   one product: it is shown large, then the maker.
 *   seller   no website of its own: who is behind it and where support comes from sits right after the product.
 *   story    at least three dated milestones: history first.
 *   desk     at least three manuals: manuals and contacts right after the products.
 *   shelf    everything else: products first, then text with the contacts in a side column.
 *   plain    no profile yet.
 */
export type BrandLayout = "single" | "seller" | "story" | "desk" | "shelf" | "plain";

/** A fixed number for a slug, to split brands that fit two layouts equally well. Never changes between visits. */
const pick = (slug: string, n: number) =>
  [...slug].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) >>> 0, 7) % n;

export function brandLayout(profile: BrandProfile | null, productCount: number): BrandLayout {
  if (!profile) return "plain";
  if (profile.status === "marketplace") return "seller";
  if (productCount === 1) return "single";
  const story = (profile.milestones?.length ?? 0) >= 3;
  const desk = profile.manuals.length >= 3;
  if (story && desk) return pick(profile.slug, 2) ? "story" : "desk";
  if (story) return "story";
  if (desk) return pick(profile.slug, 3) ? "desk" : "shelf";
  return "shelf";
}

/** Smaller differences between pages of the same layout: side of the photo, open or folded answers, FAQ heading. */
export const brandVariant = (slug: string) => ({
  flip: pick(`${slug}#photo`, 2) === 1,
  openFaq: pick(`${slug}#faq`, 2) === 1,
  faqHeading: pick(`${slug}#title`, 4),
});
