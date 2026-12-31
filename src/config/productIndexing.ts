// These editorial pages remain discoverable even when their catalog listings are unconfirmed.
const indexableListings = new Set([
  "2024-upgraded-wifi-spy-camera-with-superior-quality",
  "wireless-diy-home-security-alarm-system-smart-life-app",
]);

export function isIndexableProduct(product: { slug: string; noindex?: number | null }) {
  return !product.noindex || indexableListings.has(product.slug);
}
