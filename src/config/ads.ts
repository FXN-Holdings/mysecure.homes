/**
 * Analytics and advertising identifiers.
 *
 * Both are public values that end up in the page, so they live here rather than in the
 * environment. An empty GA4 ID prevents analytics loading. The AdSense publisher script is
 * controlled by `ads.enabled` and loads only in production on pages that opt in.
 */

export const analytics = {
  /**
   * GA4 measurement ID, `G-` followed by the property's characters (Admin → Data streams → the
   * web stream). Empty: no analytics is loaded at all.
   */
  measurementId: "G-ELRHXXS084",
};

export const ads = {
  /**
   * Master switch for the publisher script. Auto ads formats and placements are configured in
   * the AdSense account.
   */
  enabled: true,

  /** AdSense publisher ID, from the account's ad code. */
  client: "ca-pub-2867376862905050",

  /**
   * Slot ID of the "In-article ad" unit shown between article sections (AdSense → Ads → By ad unit;
   * the number in `data-ad-slot`). One unit serves every position. Empty: no in-article ads.
   * Positions are chosen by src/lib/article-ads.ts.
   */
  inArticleSlot: "8616483775" as string,
} as const;
