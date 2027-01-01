// Products whose exact model or price is not confirmed carry `noindex` in the catalog. These ones may appear in search
// engines and the sitemap all the same (the owner's decision, 1 Jan 2027). Their `noindex` mark stays: it keeps
// their prices out of the structured data and out of the price comparisons.
const indexableListings = new Set([
  "2-1gal-smart-humidifier-with-diffuser",
  "2024-upgraded-wifi-spy-camera-with-superior-quality",
  "2k-wifi-camera-for-home-security-with-phone-app",
  "blink-outdoor-camera-and-video-doorbell-bundle",
  "blink-video-doorbell-and-outdoor-4-camera-system",
  "blink-video-doorbell-outdoor-camera-system",
  "colorful-screen-smart-home-security-system-kitalexa-google-compatible",
  "daybetter-smart-wifi-led-strip-lights",
  "eightree-mini-wi-fi-smart-plug-with-alexa-compatibility",
  "geeni-wi-fi-smart-wall-outlet-2-pack-for-alexa-home",
  "grsico-wireless-home-alarm-system-9-piece-kit-with-alexa",
  "guggre-1080p-video-doorbell-with-smart-features",
  "home-security-system-wireless-smart-wifi-alarm",
  "jemay-smoke-alarm-advanced-technology-test-button-bundle",
  "mokot-solar-outdoor-motion-sensor-lights-4-pack",
  "ninesky-dehumidifier-85-oz-water-tank-800-sq-ft-auto-shut-off",
  "occuwave-smart-security-camera-with-wireless-cloud-storage",
  "outdoor-solar-powered-dual-motion-sensor-security-lights",
  "portable-4-in-1-evaporative-air-cooler-with-remote-control",
  "ring-battery-doorbell-with-hd-video-and-alerts",
  "smart-fingerprint-padlock-with-keyless-biometric-technology",
  "smart-wifi-led-strip-lights-alexa-google-compatible",
  "tessan-smart-power-strip-with-remote-controll-outlets",
  "tkmars-wireless-doorbell-with-display-monitor",
  "tuflorexa-1080p-wi-fi-video-doorbell-with-night-vision",
  "ustellar-100w-outdoor-motion-sensor-flood-light-1-pack",
  "vanaorbi-1080p-wireless-video-doorbell-camera",
  "wifi-smart-plug-with-alexa-and-google-home",
  "wireless-1080p-battery-powered-video-doorbell-camera",
  "wireless-alarm-system-for-home-security",
  "wireless-diy-home-security-alarm-system-smart-life-app",
  "wireless-outdoor-security-cameras-with-ai-motion-detection",
  "wireless-outdoor-smart-doorbell-with-night-vision",
]);

export function isIndexableProduct(product: { slug: string; noindex?: number | null }) {
  return !product.noindex || indexableListings.has(product.slug);
}
