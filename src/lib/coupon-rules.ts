/**
 * Which of the Affiliate Hub's offers this site shows. The hub's list covers every kind of shop (parking, fashion, snacks);
 * only stores a reader of this site would use are kept, and only offers that still say something useful on their own.
 * No I/O, so the tests can use it directly.
 */

/** An offer as the hub writes it in data/distribution/mysecure.homes.json. */
export interface HubOffer {
  description?: string | null;
  lastSeenAt?: string | null;
  id: string | number;
  network: string;
  title: string | null;
  code: string | null;
  url: string | null;
  landingUrl: string | null;
  countries: string | null;
  startsAt: string | null;
  endsAt: string | null;
}

export interface Coupon {
  checkedAt?: string;
  termsUrl?: string;
  id: string;
  store: string;
  title: string;
  code: string | null;
  url: string;
  /** ISO time, or null when the store gives no end date. */
  endsAt: string | null;
  group: CouponGroup;
  /** Only for /coupons, not beside a product. */
  pageOnly: boolean;
}

/**
 * Stores by web address, with the name the catalog uses for the same store or brand, so that product pages find theirs.
 * Codes come from every network in the hub. A new store appears once it is added here or in `moreStores`, and, when our own
 * accounts don't have it, in STORE_CODES in the hub's public-coupons.mjs.
 */
export const couponStores: Record<string, string> = {
  "acehardware.com": "Ace Hardware",
  "americanblinds.com": "American Blinds",
  "aqara.com": "Aqara",
  "arlo.com": "Arlo",
  "bedbathandbeyond.com": "Bed Bath & Beyond",
  "blackanddecker.com": "BLACK+DECKER",
  "dreo.com": "DREO",
  "ecobee.com": "ecobee",
  "eufy.com": "eufy",
  "frigidaire.com": "Frigidaire",
  "gl-inet.com": "GL.iNet",
  "govee.com": "Govee",
  "greenworkstools.com": "Greenworks",
  "homedepot.com": "Home Depot",
  "iqair.com": "IQAir",
  "kohls.com": "Kohl's",
  "lowes.com": "Lowe's",
  "malwarebytes.com": "Malwarebytes",
  "meross.com": "Meross",
  "pioneerminisplit.com": "Pioneer Mini Split",
  "reolink.com": "Reolink",
  "switch-bot.com": "SwitchBot",
  "target.com": "Target",
};

/** The parts of /coupons, in order. */
export const couponGroups = {
  smart: "Security and smart home",
  tools: "Tools, power and garden",
  home: "Furniture, lighting and appliances",
  more: "Electronics and more",
} as const;
export type CouponGroup = keyof typeof couponGroups;

const smartStores = new Set(
  "Aqara,Arlo,ecobee,eufy,GL.iNet,Govee,Malwarebytes,Meross,Reolink,SwitchBot".split(","),
);
const toolStores = new Set("Ace Hardware,BLACK+DECKER,Greenworks,Home Depot,Lowe's".split(","));

/**
 * Stores whose codes only appear on /coupons (1 Jan 2027). Their codes are often for one model or for water filters, so they
 * would mislead beside a product. `products`: the code is for the brand's whole store, so it may appear there too.
 */
export const moreStores: Record<string, { name: string; group: CouponGroup; products?: boolean }> =
  {
    "lightedaddressnumbers.com": { name: "Lighted Address Numbers", group: "home" },
    "sensibo.com": { name: "Sensibo", group: "smart", products: true },
    "smartwingshome.com": { name: "SmartWings", group: "smart", products: true },
    "tp-link.com": { name: "TP-Link", group: "smart", products: true },

    "acmetools.com": { name: "Acme Tools", group: "tools" },
    "bluettipower.com": { name: "BLUETTI", group: "tools" },
    "cpooutlets.com": { name: "CPO Outlets", group: "tools" },
    "cubcadet.com": { name: "Cub Cadet", group: "tools" },
    "giraffetools.com": { name: "Giraffe Tools", group: "tools" },
    "lionenergy.com": { name: "Lion Energy", group: "tools" },
    "olightstore.com": { name: "Olight", group: "tools" },
    "order.grabo.com": { name: "GRABO", group: "tools" },
    "troybilt.com": { name: "Troy-Bilt", group: "tools" },

    "amana.com": { name: "Amana", group: "home" },
    "brightech.com": { name: "Brightech", group: "home" },
    "brondell.com": { name: "Brondell", group: "home" },
    "costway.com": { name: "Costway", group: "home" },
    "easyplumbing.com": { name: "Easy Plumbing", group: "home" },
    "everydropwater.com": { name: "EveryDrop", group: "home" },
    "grandpatio.com": { name: "Grand Patio", group: "home" },
    "hernest.com": { name: "Hernest", group: "home" },
    "keurig.com": { name: "Keurig", group: "home" },
    "maytag.com": { name: "Maytag", group: "home" },
    "neakasa.com": { name: "Neakasa", group: "home" },
    "nutribullet.com": { name: "nutribullet", group: "home" },
    "parrotuncle.com": { name: "Parrot Uncle", group: "home" },
    "reibii.com": { name: "REIBII", group: "home" },
    "shophorne.com": { name: "Horne", group: "home" },
    "simpli-home.com": { name: "Simpli Home", group: "home" },
    "tribesigns.com": { name: "Tribesigns", group: "home" },
    "twopagescurtains.com": { name: "TWOPAGES Curtains", group: "home" },
    "typhur.com": { name: "Typhur", group: "home" },
    "whirlpool.com": { name: "Whirlpool", group: "home" },
    "worldwidestereo.com": { name: "World Wide Stereo", group: "home" },
  };

/** Codes per store in `moreStores`: some send a dozen that do the same. */
const MORE_STORES_MAX = 4;

/** Finished events, and departments and services that have nothing to do with a home. */
const unrelated =
  /\b(?:black friday|bfcm|cyber monday|labor day|memorial day|prime day|holiday price match|giveaway|gift ?cards?|crocs|toys?|instax|tide pods|apparel|clothing|shoes|jewelry|beauty|grills?|financing|apr)\b|^\S+ rewards$/i;

/** The store's own words are wrong or unclear for these codes, so we say only what is certain. */
const plainTitles: Record<string, string> = {
  IM3OFFUS: "Works on all Reolink cameras and accessories",
  IM15OFF300: "Works on all Reolink cameras and accessories",
  IM30OFF500: "Works on all Reolink cameras and accessories",
  SWITCHBOT20OFF: "Works across the whole SwitchBot store",
};

/**
 * Plain words for codes of `moreStores`, by store and code, with nothing the network didn't say. A store's other codes are
 * left out while one of these is listed.
 */
const wordedCodes: Record<string, Record<string, string>> = {
  "Acme Tools": { MET75: "$10 off selected Milwaukee orders of $99 or more, $30 off from $249" },
  Amana: {
    SAVE10: "10% off a single water filter purchase",
    SAVETEN: "10% off your first order with a new account",
  },
  BLUETTI: {
    AFF5OFF: "5% off across the US store",
    ELITE400AFF: "5% off the Elite 400 and bundles",
    ELITE5OFF: "5% off the Elite 100 V2 and bundles",
    EP6KAFF6: "5% off the EnergyPro 6K",
  },
  Brightech: { HERES5OFF: "5% off" },
  Brondell: { HORIZON15: "15% off the Horizon air purifier" },
  Costway: {
    DELIGHT30: "$30 off selected furniture over $200",
    DELIGHT10: "10% off selected items",
  },
  "CPO Outlets": { RKTFREESHIP: "Free shipping with no minimum order" },
  "Cub Cadet": { PARTS9: "9% off parts" },
  "Easy Plumbing": { NEWCUST7: "7% off your first order", SAVE5: "5% off" },
  EveryDrop: { WATERFILTER10: "10% off a water filter" },
  "Giraffe Tools": { "GIRAFFETOOL5%OFF": "5% off", $15COUPON: "$15 off" },
  GRABO: {
    GRABO15: "15% off sitewide",
    GRABO50OFF: "$50 off orders over $399",
    GRABOSHIP: "Free shipping on any order",
  },
  "Grand Patio": { GP15: "$15 off orders over $100" },
  Hernest: {
    CPF15: "15% off sitewide, with no minimum order",
    HECL10: "Extra 10% off clearance",
    NEW5: "Extra 5% off new arrivals",
  },
  Horne: {
    FREESHIP: "Free shipping on orders over $75",
    OUTLET15: "Extra 15% off outlet items",
    SAVE5: "5% off Brass Brothers",
  },
  Keurig: { BREWKCUP: "K-Cup pods for $12.99 a box" },
  "Lighted Address Numbers": { AF5LANSAS: "5% off" },
  "Lion Energy": { PJ15: "15% off your order" },
  Maytag: { SAVE10: "10% off a single water filter purchase" },
  Neakasa: { P2TENOFF: "Extra 10% off the P2 Pro pet grooming kit" },
  nutribullet: { WELCOME20: "20% off your first order" },
  Olight: {
    OLIGHTSTORE10: "10% off",
    "10IMP": "10% off the Oclip Pro clip-on flashlight",
  },
  "Parrot Uncle": { "SAS10%": "10% off" },
  REIBII: {
    REIBIIA8: "$10 off orders over $199",
    REIBII: "$5 off any order",
    HAPPYSHOP: "4% off orders over $350",
  },
  Sensibo: { BREEZYSAVINGS: "$10 off a Sensibo Air, Air Pro, Sky, Pure or Elements" },
  "Simpli Home": { SIMPLI5: "Extra 5% off all furniture", NEW5: "Extra 5% off new furniture" },
  SmartWings: { WELCOME5: "5% off smart shades and blinds" },
  "TP-Link": { AMY10OFF: "10% off across the store" },
  Tribesigns: { IMP12: "12% off orders over $100" },
  "Troy-Bilt": {
    SAVETODAY: "10% off parts",
    BRONCO: "$500 off the Bronco 46B riding mower",
    HAND10: "10% off heated hand grips",
  },
  "TWOPAGES Curtains": { WELCOME50: "$50 off your first order over $200" },
  Typhur: { SAVE10: "10% off", SVAF400: "$400 off the Sous Vide Station" },
  Whirlpool: { SAVE10: "10% off a single water filter purchase" },
  "World Wide Stereo": { MOUNTSON: "12% off Mountson mounts for Sonos speakers" },
};

/** Offers that only some people can use come after the ones for everybody. */
const limited =
  /\b(?:military|teachers?|educators?|students?|first responders?|seniors?|appreciation|card|rewards)\b/i;

const moreNames = new Set(Object.values(moreStores).map((s) => s.name));
const worded = (c: { store: string; code: string | null }) =>
  Boolean(c.code && wordedCodes[c.store]?.[c.code.toUpperCase()]);

const host = (address: string | null) => {
  const url = address ? URL.parse(address) : null;
  return url?.protocol === "https:" ? url.hostname.replace(/^www\./, "") : "";
};

// A marketplace promotion only applies to its specific listing. Keep the Partner Network URL intact.
function ebayUS(o: HubOffer, now: Date): Coupon[] {
  const item = URL.parse(o.landingUrl || "");
  const tracked = URL.parse(o.url || "");
  const title = o.title?.replace(/\s+/g, " ").trim();
  if (
    !title ||
    unrelated.test(title) ||
    o.countries !== "US" ||
    item?.origin !== "https://www.ebay.com" ||
    tracked?.origin !== item.origin ||
    !item.pathname.startsWith("/itm/") ||
    item.pathname !== tracked.pathname ||
    !/^\d+$/.test(tracked.searchParams.get("campid") || "") ||
    !o.lastSeenAt ||
    !(new Date(o.lastSeenAt) <= now) ||
    !o.endsAt ||
    !(new Date(o.endsAt) > now) ||
    (o.startsAt && !(new Date(o.startsAt) <= now))
  )
    return [];
  const terms = URL.parse(o.description || "");
  if (
    o.code &&
    (!terms || !["https://www.ebay.com", "https://pages.ebay.com"].includes(terms.origin))
  )
    return [];
  return [
    {
      id: String(o.id),
      store: "eBay",
      title,
      code: o.code,
      url: tracked.href,
      group: "smart",
      pageOnly: true,
      checkedAt: o.lastSeenAt,
      endsAt: null,
      termsUrl: o.code ? terms?.href : undefined,
    },
  ];
}

/** Big stores whose deals of the day come from the hub's daily check (network `zenrows`). Each is for one product. */
const retailers: Record<string, string> = {
  "adorama.com": "Adorama",
  "dell.com": "Dell",
  "newegg.com": "Newegg",
  "walmart.com": "Walmart",
};
const retailerNames = new Set(Object.values(retailers));

/** Offers without a code per big store; codes are all shown. */
const RETAILER_MAX = 6;

/** Walmart's deals are mostly groceries and toys, so only things for the house and electronics are kept. */
const forHome =
  /\b(?:tv|tablet|ipad|macbook|laptop|chromebook|monitor|airpods|headphones|earbuds|speaker|soundbar|smart ?watch|camera|doorbell|lock|router|wi-?fi|smart|vacuum|purifier|humidifier|dehumidifier|air conditioner|heater|fan|air fryer|cooker|coffee maker|mixer|blender|microwave|toaster|oven|refrigerator|freezer|washer|dryer|lamp|bulbs?|lights?|drill|tool set|generator|mattress|sofa|desk|chair|shelf|bookcase)\b/i;
const forChildren = /\b(?:toys?|kids?|boys?|girls?|baby|ages \d+|easy bake)\b/i;

function retailerDeal(o: HubOffer, now: Date): Coupon[] {
  const store = retailers[host(o.landingUrl)];
  // "Product name — $499.00 (was $659.00)": long names are cut, the saving stays whole.
  const [, name, saving] = (o.title ?? "").replace(/\s+/g, " ").match(/^(.+) — (\$.+)$/) ?? [];
  if (
    !store ||
    !name ||
    retailers[host(o.url)] !== store ||
    o.countries !== "US" ||
    !o.lastSeenAt ||
    !(new Date(o.lastSeenAt) <= now) ||
    // The day the next check is due, not an end date of the store.
    !o.endsAt ||
    !(new Date(o.endsAt) > now) ||
    (store === "Walmart" && (!forHome.test(name) || forChildren.test(name)))
  )
    return [];
  const short = name.length <= 90 ? name : `${name.slice(0, 89).replace(/[\s,(–-]+\S*$/, "")}…`;
  return [
    {
      id: String(o.id),
      store,
      title: `${short} — ${saving}`,
      code: o.code?.trim() || null,
      url: o.url!,
      endsAt: null,
      group: "more",
      pageOnly: true,
      checkedAt: o.lastSeenAt,
    },
  ];
}

/** The part of the earlier price that is taken off, for "$499.00 (was $659.00)". */
const retailerSaving = (c: Coupon) => {
  const [, price, before] =
    (retailerNames.has(c.store) && c.title.match(/ — \$([\d.]+) \(.*\$([\d.]+)\)$/)) || [];
  return before ? 1 - Number(price) / Number(before) : 0;
};

const ebaySaving = (c: Coupon) =>
  c.store === "eBay" ? Number(c.title.match(/\((\d+)%/)?.[1] || 0) : 0;
const deviceTypes = [
  /camera|cctv/i,
  /lock|deadbolt/i,
  /doorbell/i,
  /bulb|light/i,
  /plug|socket/i,
  /vacuum|deebot/i,
  /mesh|router/i,
  /echo|speaker/i,
  /purifier/i,
  /hub|gateway/i,
];

/** The offers to show, codes first and offers for everybody before the rest; the same offer once. */
export function pickCoupons(offers: HubOffer[], now = new Date()): Coupon[] {
  const seen = new Set<string>();
  const shown = new Map<string, number>();
  const wordedStores = new Set<string>();
  return offers
    .flatMap((o): Coupon[] => {
      if (o.network === "ebay") {
        const [item] = ebayUS(o, now);
        if (!item) return [];
        const key = "ebay|" + (item.code || item.title.toLowerCase());
        if (seen.has(key)) return [];
        seen.add(key);
        return [item];
      }
      if (o.network === "zenrows") {
        const [item] = retailerDeal(o, now);
        if (!item) return [];
        const key = `${item.store}|${item.code ?? item.title.toLowerCase()}`;
        if (seen.has(key)) return [];
        seen.add(key);
        return [item];
      }
      const address = host(o.landingUrl);
      const more = moreStores[address];
      const store = couponStores[address] ?? more?.name;
      const code = o.code?.trim() || null;
      if (!store || !host(o.url)) return [];
      const title =
        (code && (plainTitles[code] ?? wordedCodes[store]?.[code.toUpperCase()])) ||
        (o.title ?? "").replace(/\s+/g, " ").trim();
      if (!title || title === code || title.length > 120 || unrelated.test(title)) return [];
      if (o.countries && !/\bUS\b/.test(o.countries)) return [];
      if (o.startsAt && new Date(o.startsAt) > now) return [];
      if (o.endsAt && !(new Date(o.endsAt) > now)) return [];
      const key = `${store}|${code ?? title.toLowerCase()}`;
      if (seen.has(key)) return [];
      seen.add(key);
      const group =
        more?.group ??
        (smartStores.has(store) ? "smart" : toolStores.has(store) ? "tools" : "home");
      const pageOnly = Boolean(more && !more.products);
      return [
        { id: String(o.id), store, title, code, url: o.url!, endsAt: o.endsAt, group, pageOnly },
      ];
    })
    .sort(
      (a, b) =>
        Number(!a.code) - Number(!b.code) ||
        Number(retailerNames.has(a.store)) - Number(retailerNames.has(b.store)) ||
        Number(limited.test(a.title)) - Number(limited.test(b.title)) ||
        a.store.localeCompare(b.store) ||
        Number(!worded(a)) - Number(!worded(b)) ||
        ebaySaving(b) - ebaySaving(a) ||
        retailerSaving(b) - retailerSaving(a) ||
        a.title.localeCompare(b.title),
    )
    .filter((c) => {
      if (c.store === "eBay" && !c.code) {
        const device = deviceTypes.findIndex((kind) => kind.test(c.title));
        if (device >= 0) {
          if (seen.has("device:" + device)) return false;
          seen.add("device:" + device);
        }
        const n = (shown.get(c.store) || 0) + 1;
        shown.set(c.store, n);
        return n <= 8;
      }
      if (retailerNames.has(c.store)) {
        if (c.code) return true;
        const n = (shown.get(c.store) ?? 0) + 1;
        shown.set(c.store, n);
        return n <= RETAILER_MAX;
      }
      if (!moreNames.has(c.store)) return true;
      // Beside a code in our own words, the network's vaguer ones of the same store add nothing.
      if (worded(c)) wordedStores.add(c.store);
      else if (wordedStores.has(c.store)) return false;
      const n = (shown.get(c.store) ?? 0) + 1;
      shown.set(c.store, n);
      return n <= MORE_STORES_MAX;
    });
}

/** Offers for one product: those of the stores that sell it and of its own brand. */
export function couponsFor(coupons: Coupon[], names: (string | null | undefined)[]): Coupon[] {
  const wanted = new Set(names.flatMap((n) => (n ? [n.toLowerCase()] : [])));
  return coupons.filter((c) => !c.pageOnly && wanted.has(c.store.toLowerCase()));
}
