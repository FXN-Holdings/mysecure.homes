// Products whose exact model or price is not confirmed carry `noindex` in the catalog. These ones may appear in search
// engines and the sitemap all the same (the owner's decision, 1 Jan 2027). Their `noindex` mark stays: it keeps
// their prices out of the structured data and out of the price comparisons.
const indexableListings = new Set([
  "2024-upgraded-wifi-spy-camera-with-superior-quality",
  "2k-wifi-camera-for-home-security-with-phone-app",
  "geeni-wi-fi-smart-wall-outlet-2-pack-for-alexa-home",
  "guggre-1080p-video-doorbell-with-smart-features",
  "jemay-smoke-alarm-advanced-technology-test-button-bundle",
  "mokot-solar-outdoor-motion-sensor-lights-4-pack",
  "occuwave-smart-security-camera-with-wireless-cloud-storage",
  "outdoor-solar-powered-dual-motion-sensor-security-lights",
  "tessan-smart-power-strip-with-remote-controll-outlets",
  "wifi-smart-plug-with-alexa-and-google-home",
  "wireless-diy-home-security-alarm-system-smart-life-app",
]);

export function isIndexableProduct(product: { slug: string; noindex?: number | null }) {
  return !product.noindex || indexableListings.has(product.slug);
}
