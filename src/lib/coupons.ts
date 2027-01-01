/**
 * Discount codes and offers from the Affiliate Hub. The hub rewrites one file for this site on the same host, so new codes
 * show up, and ended ones go, without a build. Without the file the site simply shows no offers.
 */
import { readFileSync, statSync } from "node:fs";
import { pickCoupons, type Coupon, type HubOffer } from "./coupon-rules";

const FILE =
  process.env.HUB_COUPONS_FILE ??
  "/opt/projects/affiliates-dashboard/data/distribution/mysecure.homes.json";
const RECHECK_MS = 60_000;

let offers: HubOffer[] = [];
let readAt = 0;
let checkedAt = 0;

export function getCoupons(): Coupon[] {
  const now = Date.now();
  if (now - checkedAt > RECHECK_MS) {
    checkedAt = now;
    try {
      const mtime = statSync(FILE).mtimeMs;
      if (mtime !== readAt) {
        const docs = (JSON.parse(readFileSync(FILE, "utf8")) as { docs?: HubOffer[] }).docs;
        if (!Array.isArray(docs)) throw new Error("no list of offers");
        offers = docs;
        readAt = mtime;
      }
    } catch (err) {
      console.error(`[coupons] ${FILE}: ${(err as Error).message}. Keeping the last list.`);
    }
  }
  return pickCoupons(offers, new Date(now));
}
