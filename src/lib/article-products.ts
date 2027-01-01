import { parseFragment, type DefaultTreeAdapterTypes } from "parse5";
import { topicHubs } from "@/config/topicHubs";
import type { Category } from "@/config/categories";
import { descendantSlugs } from "@/lib/categories";
import { db, getCatalog, productRedirects } from "./db";

// Match editorial selections to a passage so they stay beside the relevant text.
const placements: Record<string, [string, string][]> = {
  "2024-smart-outdoor-cameras": [
    ["tapo-c500-outdoor-pan-tilt-security-camera", "test your Wi-Fi at the mounting spot"],
    ["eufy-solocam-s340-dual-lens-solar-security-camera", "Eufy SoloCam S340: high scores for"],
  ],
  "apartment-doorbell-camera-options": [
    ["ring-battery-video-doorbell-hd-wireless-camera", "No-Drill Mounts are model-specific"],
    [
      "ring-indoor-cam-2nd-gen-2023-release-1080p-hd-video-black",
      "If you use an indoor camera, our indoor camera",
    ],
  ],
  "arlo-video-doorbell-review-features-and-benefits": [
    ["arlo-2nd-gen-2k-video-doorbell-battery-wired", "A hardwired 2nd Gen"],
    [
      "arlo-essential-video-doorbell-hd-1800-view",
      "used the Essential Wire-Free too heavily during testing",
    ],
  ],
  "best-biometric-door-locks": [
    [
      "wyze-auto-lock-bolt-v2-fingerprint-smart-deadbolt",
      "Treat the scanner as a convenience feature",
    ],
    ["schlage-encode-smart-wi-fi-deadbolt-century-trim", "Schlage Encode: four AA batteries,"],
  ],
  "best-local-storage-for-ip-cameras": [
    ["tapo-c101-1080p-indoor-security-camera", "microSD card in the camera"],
    ["tapo-c210p2-2k-pan-tilt-indoor-camera-2-pack", "With Loop Recording turned on"],
  ],
  "best-smart-home-alarms": [
    ["ring-alarm-contact-sensor-2nd-gen-2-pack", "Ring’s sensors don’t use your Wi-Fi"],
    [
      "simplisafe-5-piece-wireless-home-security-system",
      "On SimpliSafe, basic features keep working",
    ],
  ],
  "biometric-door-locks-guide": [
    ["eufy-smart-lock-c220-fingerprint-deadbolt", "Eufy says its locks give low-battery warnings"],
    ["wyze-auto-lock-bolt-v2-fingerprint-smart-deadbolt", "want guest codes instead of spare keys"],
  ],
  "boost-security-today": [
    ["lepower-40w-hardwired-motion-sensor-security-light", "lighting at entrances and exits"],
    ["tapo-c101-1080p-indoor-security-camera", "Local recording keeps running costs down."],
  ],
  "diy-home-security-kits": [
    ["simplisafe-entry-sensor-4-pack", "SimpliSafe’s entry sensor"],
    [
      "ring-alarm-contact-sensor-2nd-gen-2-pack",
      "check the gap. On Ring’s 2nd-gen contact sensor, there should be",
    ],
  ],
  "do-it-yourself-installing-your-security-system": [
    ["simplisafe-entry-sensor-4-pack", "set up any entry sensor"],
    ["simplisafe-5-piece-wireless-home-security-system", "before you start a motion detector test"],
  ],
  "easy-smart-lock-installation": [
    ["schlage-encode-smart-wi-fi-deadbolt-century-trim", "In Schlage’s deadbolt guide"],
    ["eufy-smart-lock-c220-fingerprint-deadbolt", "Check your manual for the battery type"],
  ],
  "evolving-smart-home-security": [
    ["schlage-encode-smart-wi-fi-deadbolt-century-trim", "assigning a temporary code"],
    ["tapo-c101-1080p-indoor-security-camera", "trace one recording"],
  ],
  "fingerprint-lock-technology-unveiled": [
    ["wyze-auto-lock-bolt-v2-fingerprint-smart-deadbolt", "Lock Bolt v2"],
    ["eufy-smart-lock-c220-fingerprint-deadbolt", "Clean and dry your finger"],
  ],
  "fix-motion-alerts-now": [
    ["ring-outdoor-cam-2k", "Ring lists moving trees"],
    [
      "ring-battery-video-doorbell-hd-wireless-camera",
      "hardware, our wired vs battery video doorbells guide covers other differences",
    ],
  ],
  "get-started-with-home-automation": [
    ["google-nest-smart-thermostat-programmable-wifi-charcoal", "customers save 10-12% on heating"],
    ["aqara-door-and-window-sensor-p2", "Check two labels on the box"],
  ],
  "green-smart-home-security": [
    ["eufy-solocam-s340-dual-lens-solar-security-camera", "SoloCam S340"],
    [
      "philips-hue-motion-sensor-works-with-hue-smart-lights",
      "Hue motion sensors have daylight sensors",
    ],
  ],
  "home-security-camera-placement": [
    ["ring-battery-video-doorbell-hd-wireless-camera", "Ring says doorbells should sit"],
    [
      "ring-indoor-cam-2nd-gen-2023-release-1080p-hd-video-black",
      "a corner mount gives the largest amount of coverage",
    ],
  ],
  "indoor-camera-privacy-tips": [
    ["ring-pan-tilt-indoor-cam", "Pan-Tilt Indoor Cam"],
    [
      "ring-indoor-cam-2nd-gen-2023-release-1080p-hd-video-black",
      "shutter. The Arlo Essential Indoor Camera has a Privacy Shield",
    ],
  ],
  "indoor-ip-camera-tips": [
    ["ring-indoor-cam-2nd-gen-2023-release-1080p-hd-video-black", "Ring’s placement guidance"],
    ["ring-pan-tilt-indoor-cam", "you want motion alerts on your phone"],
  ],
  "indoor-pan-and-tilt-vs-fixed": [
    ["wyze-cam-pan-v3-indoor-outdoor-security-camera", "Wyze Cam Pan v3 sees"],
    [
      "ring-pan-tilt-indoor-cam",
      "here are physical. Ring’s Pan-Tilt Indoor Cam has a built-in privacy",
    ],
  ],
  "led-outdoor-lighting-guide": [
    [
      "lepower-led-motion-sensor-outdoor-security-light-38w",
      "between dusk-to-dawn and motion lights",
    ],
    [
      "lepower-40w-hardwired-motion-sensor-security-light",
      "Rear garden: a PIR motion-sensor light, though wildlife can",
    ],
  ],
  "must-have-smart-security-devices": [
    ["ring-wired-doorbell-pro-4k-video-with-zoom", "The Wired Doorbell 2K Plus and 4K Pro"],
    ["ring-pan-tilt-indoor-cam", "aren’t available on the Pan-Tilt Indoor Cam, the Stick Up"],
  ],
  "must-have-wireless-security-cameras": [
    ["ring-outdoor-cam-2k", "A camera records and alerts you"],
    ["eufy-solocam-s340-dual-lens-solar-security-camera", "battery, plug-in or solar versions"],
  ],
  "must-watch-security-films": [
    ["tapo-c101-1080p-indoor-security-camera", "local storage for IP cameras"],
    [
      "ring-indoor-cam-2nd-gen-2023-release-1080p-hd-video-black",
      "Indoor cameras raise extra questions",
    ],
  ],
  "nest-video-doorbell-review-a-comprehensive-look": [
    ["google-nest-battery-doorbell-ivy-color", "3 hours"],
    ["ring-wired-doorbell-2k", "turn it into a wired doorbell, though. Google says"],
  ],
  "night-vision-cameras-guide": [
    ["tapo-c101-1080p-indoor-security-camera", "the camera turns on infrared LEDs"],
    ["ring-outdoor-cam-2k", "Ring’s advice for glare at night"],
  ],
  "outdoor-camera-diy-installation": [
    ["ring-outdoor-cam-2k", "Ring’s battery camera steps"],
    ["tapo-c500-outdoor-pan-tilt-security-camera", "Speed counts as well"],
  ],
  "outdoor-motion-detector-mastery": [
    [
      "lepower-40w-hardwired-motion-sensor-security-light",
      "Lights fitted with one switch on automatically",
    ],
    ["hmcity-120-led-solar-motion-sensor-lights", "PIR lights are easily set off"],
  ],
  "ring-security-system-power": [
    ["ring-alarm-contact-sensor-2nd-gen-2-pack", "contact sensor"],
    ["ring-alarm-14-piece-kit", "The Base Station can sit"],
  ],
  "secure-your-home-checklist": [
    ["kasa-smart-plug-hs103p2-wi-fi-outlet", "timers on lights"],
    [
      "philips-hue-white-a19-75w-smart-bulb-1100-lumen",
      "the pattern isn’t obvious. Smart bulbs and plugs can do",
    ],
  ],
  "security-benefits": [
    ["ring-alarm-14-piece-kit", "With a Ring Alarm Kit"],
    ["ring-alarm-pro", "Cellular backup"],
  ],
  "security-camera-offline-fix": [
    ["blink-mini-indoor-smart-security-camera-with-alexa", "The Blink Mini, Wired Floodlight"],
    [
      "ring-battery-video-doorbell-hd-wireless-camera",
      "If your battery doorbell keeps running flat, our",
    ],
  ],
  "security-cameras-evolution": [
    ["ring-outdoor-cam-2k", "Ring’s range shows the trade-off"],
    ["ring-indoor-cam-2nd-gen-2023-release-1080p-hd-video-black", "For indoor cameras"],
  ],
  "security-documentaries": [
    ["kasa-smart-plug-hs103p2-wi-fi-outlet", "password, or set one lamp on a timer. Then use our"],
    [
      "ring-indoor-cam-2nd-gen-2023-release-1080p-hd-video-black",
      "have cameras indoors, our indoor camera privacy tips cover where",
    ],
  ],
  "security-integration-tips": [
    ["aeotec-smart-home-hub-for-smartthings", "Samsung says SmartThings supports"],
    ["aqara-door-and-window-sensor-p2", "Matter is a common language"],
  ],
  "simple-and-effective-security": [
    ["ring-wired-doorbell-plus-with-2k-video", "The Ring Wired Doorbell Plus"],
    [
      "lepower-40w-hardwired-motion-sensor-security-light",
      "same police page says motion-sensor floodlights and timer-controlled interior lights",
    ],
  ],
  "simple-smart-security-diy": [
    ["google-nest-battery-doorbell-ivy-color", "Nest Doorbell (battery)"],
    ["ring-wired-doorbell-2k", "A wired doorbell takes power from your"],
  ],
  "smart-home-gadgets-guide": [
    ["philips-hue-bridge-for-smart-lighting-control", "Hue Bridge"],
    [
      "google-nest-smart-thermostat-programmable-wifi-charcoal",
      "the wall. On the Nest Thermostat and the Nest Learning",
    ],
  ],
  "smart-home-security": [
    ["ring-alarm-14-piece-kit", "Ring Alarm"],
    [
      "ring-indoor-cam-2nd-gen-2023-release-1080p-hd-video-black",
      "at home, like an indoor camera you only check from",
    ],
  ],
  "smart-home-security-64": [
    ["ring-alarm-pro", "Ring Alarm Pro"],
    ["simplisafe-5-piece-wireless-home-security-system", "comparing alarm kits"],
  ],
  "smart-home-security-benefits": [
    ["ring-battery-video-doorbell-hd-wireless-camera", "a delivery arrives"],
    ["schlage-encode-smart-wi-fi-deadbolt-century-trim", "a keypad lock with scheduled codes"],
  ],
  "smart-home-security-devices": [
    [
      "schlage-encode-smart-wi-fi-deadbolt-century-trim",
      "check your camera or lock while you’re out",
    ],
    ["ring-indoor-cam-2nd-gen-2023-release-1080p-hd-video-black", "indoor camera privacy tips"],
  ],
  "smart-home-security-gear": [
    ["google-nest-battery-doorbell-ivy-color", "Nest Doorbell (battery)"],
    [
      "ring-battery-video-doorbell-hd-wireless-camera",
      "A video doorbell puts a camera at the bell push",
    ],
  ],
  "smart-home-security-mastery": [
    ["ring-alarm-14-piece-kit", "Ring Alarm"],
    ["yolink-door-and-window-sensor-kit-4-pack-with-hub", "Contact sensors go on doors and"],
  ],
  "smart-home-security-tips": [
    ["aeotec-smartthings-zigbee-motion-sensor", "motion sensors are best in rooms"],
    [
      "yolink-door-and-window-sensor-kit-4-pack-with-hub",
      "locks and motion and contact sensors, but cameras aren’t",
    ],
  ],
  "smart-lock-options-unlocked": [
    ["schlage-encode-smart-wi-fi-deadbolt-century-trim", "Schlage Encode"],
    ["eufy-smart-lock-c220-fingerprint-deadbolt", "Built-in Wi-Fi. The August Wi-Fi Smart Lock"],
  ],
  "smart-locks-fingerprint-vs-facial": [
    [
      "wyze-auto-lock-bolt-v2-fingerprint-smart-deadbolt",
      "one entry method that doesn’t need the scanner",
    ],
    ["eufy-smart-lock-c220-fingerprint-deadbolt", "On fingerprint locks, eufy lists a"],
  ],
  "smart-security-benefits": [
    ["schlage-encode-smart-wi-fi-deadbolt-century-trim", "Schlage’s app"],
    ["kasa-kl110-dimmable-wi-fi-smart-light-bulb", "If you use smart bulbs on a schedule"],
  ],
  "smart-security-tips": [
    ["ring-alarm-contact-sensor-2nd-gen-2-pack", "checking frame clearance"],
    ["ring-battery-video-doorbell-hd-wireless-camera", "a live view or a saved clip"],
  ],
  "solar-security-boost-lights": [
    ["hmcity-120-led-solar-motion-sensor-lights", "charging conditions used to quote runtime"],
    ["mihani-solar-motion-sensor-flood-lights-2-pack", "adjustable hold time"],
  ],
  "step-by-step-guide-how-to-install-your-home-security-system": [
    ["simplisafe-entry-sensor-4-pack", "An entry sensor"],
    [
      "simplisafe-5-piece-wireless-home-security-system",
      "For placement, SimpliSafe’s base station guide gives three rules:",
    ],
  ],
  "step-by-step-guide-to-installing-your-video-doorbell": [
    ["ring-wired-doorbell-2k", "a manufacturer-approved adapter"],
    ["ring-battery-video-doorbell-hd-wireless-camera", "charge a battery model before pairing"],
  ],
  "top-10-outdoor-motion-sensors": [
    ["philips-hue-bridge-for-smart-lighting-control", "for the outdoor sensor a bridge"],
    [
      "lepower-40w-hardwired-motion-sensor-security-light",
      "security lighting such as motion-sensor floodlights creates the impression of",
    ],
  ],
  "top-5-best-video-doorbells-for-2024": [
    ["arlo-2nd-gen-2k-video-doorbell-battery-wired", "Arlo Video Doorbell"],
    [
      "ring-wired-doorbell-pro-4k-video-with-zoom",
      "check. Ring’s Wired Doorbell 4K Pro and Wired Doorbell 2K",
    ],
  ],
  "travel-security-solutions-simplified": [
    ["kasa-smart-plug-hs103p2-wi-fi-outlet", "Put lamps on timer plugs"],
    ["ring-battery-video-doorbell-hd-wireless-camera", "the charging trade-off"],
  ],
  "trusted-smart-home-cameras": [
    ["ring-outdoor-cam-2k", "the more practical"],
    ["wyze-cam-v4-2-5k-indoor-outdoor-security-camera", "Check the spec sheet for three things"],
  ],
  "understanding-the-basics-of-security-system-installation": [
    ["simplisafe-entry-sensor-4-pack", "SimpliSafe’s entry sensors attach"],
    [
      "aeotec-smartthings-zigbee-motion-sensor",
      "says its PIR (heat-based) motion sensor is more sensitive to",
    ],
  ],
  "upgrade-your-security": [
    ["ring-battery-video-doorbell-hd-wireless-camera", "someone leaving a parcel"],
    ["schlage-encode-smart-wi-fi-deadbolt-century-trim", "guest-code administration"],
  ],
  "value-home-security-benefits": [
    ["simplisafe-5-piece-wireless-home-security-system", "SimpliSafe prices its plans"],
    [
      "ring-indoor-cam-2nd-gen-2023-release-1080p-hd-video-black",
      "the first place. Keep indoor cameras out of bedrooms and",
    ],
  ],
  "video-doorbell-comparison-find-your-perfect-match": [
    ["arlo-2nd-gen-2k-video-doorbell-battery-wired", "Arlo Video Doorbell 2K"],
    [
      "ring-battery-video-doorbell-hd-wireless-camera",
      "The Ring Battery Doorbell costs about twice as",
    ],
  ],
  "video-doorbell-features-explained": [
    ["google-nest-battery-doorbell-ivy-color", "Nest Doorbell (battery)"],
    [
      "ring-wired-doorbell-plus-with-2k-video",
      "the transformer matches. Ring’s Wired Doorbell Plus, Pro, 2K Plus",
    ],
  ],
  "wifi-smart-bulb-mechanics": [
    ["kasa-kl125-multicolor-wi-fi-smart-bulb-4-pack", "TP-Link’s Kasa setup guide"],
    [
      "philips-hue-bridge-for-smart-lighting-control",
      "to 10 lights.\nStandard Hue Bridge: up to 50",
    ],
  ],
  "wifi-vs-wired-automation": [
    ["ring-alarm-pro", "Ring Alarm Pro"],
    [
      "philips-hue-bridge-for-smart-lighting-control",
      "shows the pattern. The Hue Bridge has no Wi-Fi of",
    ],
  ],
  "wired-vs-battery-video-doorbells": [
    ["google-nest-battery-doorbell-ivy-color", "Nest Doorbell (battery)"],
    [
      "ring-wired-doorbell-pro-4k-video-with-zoom",
      "the non-PoE Wired Doorbell 4K Pro, aren’t compatible with",
    ],
  ],
  "wireless-camera-selection-tips": [
    ["ring-indoor-cam-2nd-gen-2023-release-1080p-hd-video-black", "Ring Indoor Cam (2nd Gen)"],
    [
      "kasa-ec70-1080p-pan-tilt-indoor-camera",
      "Reolink E1 Pro (inexpensive, pan-and-tilt): excellent for video",
    ],
  ],
  "wireless-home-security-guide": [
    ["ring-alarm-pro", "Ring Alarm Pro"],
    [
      "yolink-door-and-window-sensor-kit-4-pack-with-hub",
      "devices as you go. Contact sensors go on doors or",
    ],
  ],
};

export interface ArticleProduct {
  category_id: number;
  title: string;
  image_url: string | null;
  highlights: string | null;
  url: string;
  asin: string;
}

// article-ads uses this boundary to keep ads away from retailer links.
export const productSlot = '<aside class="product-box"></aside>';

function visibleText(node: DefaultTreeAdapterTypes.Node): string {
  if ("value" in node) return node.value;
  return "childNodes" in node ? node.childNodes.map(visibleText).join("") : "";
}

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

export async function placeArticleProducts(article: string, html: string) {
  // Standalone CMS product markers take precedence over automatic title matches.
  const marker = /<p>\s*::product:([a-z0-9-]+)::\s*<\/p>/gi;
  const explicit = html.search(marker) !== -1;
  const reviewed = explicit ? [] : placements[article];
  // Unreviewed articles qualify when they name a catalog product in full.
  // Match the longest title first so a specific variant takes priority.
  const candidates =
    reviewed ??
    getCatalog()
      .products.filter((p) => p.title.trim().split(/\s+/).length >= 3)
      .map((p): [string, string] => [p.slug, p.title])
      .sort((a, b) => b[1].length - a[1].length);

  const { childNodes } = parseFragment(html, { sourceCodeLocationInfo: true });
  const blocks = childNodes.filter((node) => "tagName" in node);
  const matches: { at: number; product: ArticleProduct }[] = [];
  for (const [index, block] of blocks.entries()) {
    const prose = visibleText(block).trim();
    const text = normalize(prose);
    if (
      /^h[2-6]$/.test(block.tagName) &&
      /^(?:faqs?|frequently asked questions|sources?|useful resources)$/.test(text)
    )
      break;
    if (!["p", "ul", "ol"].includes(block.tagName)) continue;

    const marked = explicit && block.tagName === "p"
      ? /^::product:([a-z0-9-]+)::$/i.exec(prose)?.[1]?.toLowerCase()
      : undefined;
    if (explicit && !marked) continue;
    const introducesList = !marked && prose.endsWith(":");
    // A paragraph introducing steps belongs with its list.
    const next = blocks[index + 1];
    const end = introducesList && next && ["ol", "ul"].includes(next.tagName) ? next : block;
    const at = end.sourceCodeLocation?.endOffset;
    if (
      at === undefined ||
      matches.some((m) => m.at === at) ||
      (introducesList && end === block)
    )
      continue;
    const choices = marked ? [[marked, prose] as [string, string]] : candidates;
    for (const [slug, phrase] of choices) {
      if (!` ${text} `.includes(` ${normalize(phrase)} `)) continue;
      const product = await db
        .prepare(
          `SELECT p.category_id, p.title, p.image_url, p.highlights, p.asin, l.url
         FROM products p JOIN direct_links l ON l.product_id = p.id
         WHERE p.slug = ? AND l.retailer = 'Amazon' AND COALESCE(p.noindex, 0) NOT IN (1, '1')`,
        )
        .bind(slug)
        .first<ArticleProduct>();
      const url = product && URL.parse(product.url);
      if (
        !product ||
        !url ||
        url.protocol !== "https:" ||
        !/^(?:www\.)?amazon\.com$/.test(url.hostname) ||
        !product.asin ||
        !url.pathname.split("/").includes(product.asin) ||
        !url.searchParams.get("tag")
      )
        continue;
      if (matches.some((m) => m.product.asin === product.asin)) continue;
      matches.push({ at, product });
      break;
    }
    if (matches.length === 2) break;
  }
  return {
    html: matches.reduceRight(
      (body, { at }) => body.slice(0, at) + productSlot + body.slice(at),
      html,
    ).replace(marker, ""),
    products: matches.map(({ product }) => product),
  };
}

interface SidebarProduct {
  slug: string;
  title: string;
  image_url: string;
  category_name: string;
  brand: string | null;
  category_id: number;
}

export async function relatedArticleProducts(
  category: Category,
  subject: string,
  inlineProducts: ArticleProduct[],
) {
  // Broad editorial topics (such as Home Automation) also contain guides
  // specifically about cameras, locks or doorbells.
  const [featured] = inlineProducts;
  const shops = new Set(topicHubs[category].shop);
  if (!featured) {
    if (/\bdoorbells?\b/i.test(subject)) shops.add("smart-doorbells-9");
    if (/\b(?:smart |security |indoor |outdoor |home |hacked-)cameras?\b/i.test(subject)) {
      shops.add("indoor-cameras");
      shops.add("outdoor-cameras");
    }
    if (/\b(?:smart |keypad |biometric )locks?\b/i.test(subject)) shops.add("biometric-locks");
  }
  const categories = [...shops].flatMap(descendantSlugs);
  const { results } = await db
    .prepare(
      `SELECT p.slug, p.title, p.image_url, p.category_id, c.name AS category_name, b.name AS brand
     FROM products p JOIN product_categories c ON c.id = p.category_id
     LEFT JOIN brands b ON b.id = p.brand_id
     WHERE (p.category_id = ? OR c.slug IN (${categories.map(() => "?").join(", ")}))
       AND COALESCE(p.noindex, 0) NOT IN (1, '1') AND p.image_url IS NOT NULL AND p.image_url != ''
     ORDER BY p.id`,
    )
    .bind(featured?.category_id ?? null, ...categories)
    .all<SidebarProduct>();

  // Prefer alternatives in the reviewed product's category, then match models and
  // features mentioned in the article title, excerpt and tags within those groups.
  const words = (s: string) =>
    normalize(s)
      .split(" ")
      .map((w) => w.replace(/s$/, ""));
  const terms = new Set(
    words(subject).filter(
      (w) =>
        w.length > 2 &&
        !/^(and|for|the|with|your|that|from|smart|home|you|are|can|how|one|what|security)$/.test(w),
    ),
  );
  const ranked = results
    .filter((p) => !productRedirects.get(p.slug))
    .map((p) => ({
      product: p,
      sameCategory: Number(p.category_id === featured?.category_id),
      brandMatch: Number(p.brand && terms.has(normalize(p.brand))),
      matches: [...new Set(words(p.title))].filter((w) => terms.has(w)).length,
    }))
    .sort(
      (a, b) =>
        b.sameCategory - a.sameCategory || b.brandMatch - a.brandMatch || b.matches - a.matches,
    );

  const selected = new Map<string, SidebarProduct>();
  for (const { product } of ranked) {
    if (!inlineProducts.some((item) => item.title === product.title))
      selected.set(product.slug, product);
    if (selected.size === 3) break;
  }
  return [...selected.values()];
}
