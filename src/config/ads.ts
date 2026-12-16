/**
 * Analytics and advertising identifiers.
 *
 * Both are public values that end up in the page, so they live here rather than in the
 * environment. Each one is inert while it is empty: nothing is loaded and nothing is rendered,
 * so a half-configured slot can never reach readers. Neither loads in `astro dev` or `astro
 * preview`, only in a production build.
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
   * Master switch. While this is false no page loads AdSense at all — not the units below, and
   * not the anchor or any other Auto ads format switched on in the dashboard, since those need
   * this script to appear. Turn it on once the first ad units exist and GA4 has recorded a
   * baseline for the affiliate click-out rate, so the before-and-after is readable.
   */
  enabled: false,

  /** AdSense publisher ID, from the account's ad code. */
  client: "ca-pub-2867376862905050",

  /**
   * Ad unit IDs, the `data-ad-slot` digits of each unit created in AdSense (Ads → By ad unit).
   * A slot whose ID is still empty renders nothing, so units can be switched on one at a time
   * as they are created and measured. Articles are the only pages that carry ads today; the
   * product, brand and category pages earn through affiliate click-outs instead, and do not
   * load the ad script at all (see `ads` on BaseLayout).
   */
  slots: {
    /** In the reading column, after the contents list and before the body. */
    articleInContent: "",
    /** Top of the article sidebar rail. Desktop-first: the rail stacks under the body on mobile. */
    articleSidebar: "",
    /**
     * Between sections further down the body. Left empty on purpose: switch this on only once
     * the first two units have a measured effect on the affiliate click-out rate.
     */
    articleMidBody: "",
  },
} as const;
