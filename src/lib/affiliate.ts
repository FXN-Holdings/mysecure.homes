// Exclude existing partnerships by name and destination, including Walmart's Impact links.
const excludedHost =
  /(?:^|\.)(?:(?:amazon|ebay|walmart)\.(?:[a-z]{2,3}|co\.[a-z]{2}|com\.[a-z]{2})|amzn\.to|a\.co|ebay\.us|walmrt\.us|sovrn\.co|viglink\.com)$/i;

export function excludeFromSovrn(retailer: string, destination: string): boolean {
  if (/^(amazon|ebay|walmart)\b/i.test(retailer.trim())) return true;
  const url = URL.parse(destination);
  if (!url || !["http:", "https:"].includes(url.protocol)) return true;
  return excludedHost.test(url.hostname.replace(/\.$/, ""));
}
