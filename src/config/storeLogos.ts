/** Store logos for the product page's price box, by retailer name. A store without one shows its name. */
export const storeLogos: Record<string, { src: string; width: number; height: number }> = {
  Amazon: { src: "/icons/stores/amazon.svg", width: 603, height: 182 },
  "Best Buy": { src: "/icons/stores/best-buy.png", width: 342, height: 200 },
  eBay: { src: "/icons/stores/ebay.svg", width: 117, height: 48 },
  Target: { src: "/icons/stores/target.png", width: 600, height: 184 },
  Walmart: { src: "/icons/stores/walmart.png", width: 600, height: 141 },
};
