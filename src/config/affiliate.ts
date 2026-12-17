/** The site-specific Takeads Take Link script from Platforms → Configure. */
const configuredUrl = import.meta.env.PUBLIC_TAKEADS_CONVERTLINK_URL?.trim() ?? "";

export const takeadsScriptUrl =
  /^https:\/\/convertlink\.com\/script\/[a-f0-9-]+\/bundle\.js$/i.test(configuredUrl)
    ? configuredUrl
    : "";
