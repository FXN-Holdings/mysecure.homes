/// <reference types="astro/client" />

declare module "virtual:price-history" {
  const history: Record<string, import("./lib/price-history-build.mjs").PricePoint[]>;
  export default history;
}
