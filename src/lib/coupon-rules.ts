/**
 * Which of the Affiliate Hub's offers this site shows. The hub's list covers every kind of shop (parking, fashion, snacks);
 * only stores a reader of this site would use are kept, and only offers that still say something useful on their own.
 * No I/O, so the tests can use it directly.
 */

/** An offer as the hub writes it in data/distribution/mysecure.homes.json. */
export interface HubOffer {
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
  id: string;
  store: string;
  title: string;
  code: string | null;
  url: string;
  /** ISO time, or null when the store gives no end date. */
  endsAt: string | null;
}

/**
 * Stores by web address, with the name the catalog uses for the same store or brand, so that product pages find theirs.
 * A new Takedeals store appears on the site once it is added here.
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

/** Offers that only some people can use come after the ones for everybody. */
const limited =
  /\b(?:military|teachers?|educators?|students?|first responders?|seniors?|appreciation|card|rewards)\b/i;

const host = (address: string | null) => {
  const url = address ? URL.parse(address) : null;
  return url?.protocol === "https:" ? url.hostname.replace(/^www\./, "") : "";
};

/** The offers to show, codes first and offers for everybody before the rest; the same offer once. */
export function pickCoupons(offers: HubOffer[], now = new Date()): Coupon[] {
  const seen = new Set<string>();
  return offers
    .flatMap((o): Coupon[] => {
      const store = couponStores[host(o.landingUrl)];
      const code = o.code?.trim() || null;
      const title = (code && plainTitles[code]) || (o.title ?? "").replace(/\s+/g, " ").trim();
      if (!store || !["takedeals", "direct"].includes(o.network) || !host(o.url)) return [];
      if (!title || title === code || title.length > 120 || unrelated.test(title)) return [];
      if (o.countries && !/\bUS\b/.test(o.countries)) return [];
      if (o.startsAt && new Date(o.startsAt) > now) return [];
      if (o.endsAt && !(new Date(o.endsAt) > now)) return [];
      const key = `${store}|${code ?? title.toLowerCase()}`;
      if (seen.has(key)) return [];
      seen.add(key);
      return [{ id: String(o.id), store, title, code, url: o.url!, endsAt: o.endsAt }];
    })
    .sort(
      (a, b) =>
        Number(!a.code) - Number(!b.code) ||
        Number(limited.test(a.title)) - Number(limited.test(b.title)) ||
        a.store.localeCompare(b.store) ||
        a.title.localeCompare(b.title),
    );
}

/** Offers for one product: those of the stores that sell it and of its own brand. */
export function couponsFor(coupons: Coupon[], names: (string | null | undefined)[]): Coupon[] {
  const wanted = new Set(names.flatMap((n) => (n ? [n.toLowerCase()] : [])));
  return coupons.filter((c) => wanted.has(c.store.toLowerCase()));
}
