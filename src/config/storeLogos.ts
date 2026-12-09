interface StoreLogo {
  src: string;
  width: number;
  height: number;
  /** The picture does not say the store's name, so the name has to stand next to it. */
  symbol?: boolean;
}

const logo = (file: string, width: number, height: number, symbol = false): StoreLogo => ({
  src: `/icons/stores/${file}`,
  width,
  height,
  symbol,
});

/** Store logos for the product page, by retailer name. A store without one shows only its name. */
export const storeLogos: Record<string, StoreLogo | undefined> = {
  "Abt Electronics & Appliances": logo("abt.jpg", 128, 128),
  Amazon: logo("amazon.svg", 603, 182),
  "B&H Photo-Video-Audio": logo("bh-photo.svg", 128, 128),
  "Best Buy": logo("best-buy.png", 342, 200),
  "BJ's Wholesale Club": logo("bjs.png", 50, 50),
  Crutchfield: logo("crutchfield.png", 128, 128, true),
  eBay: logo("ebay.svg", 117, 48),
  "eufy Official Store": logo("eufy.png", 128, 128, true),
  "Home Depot": logo("home-depot.png", 32, 32),
  "Lowe's": logo("lowes.svg", 128, 60),
  "Macy's": logo("macys.svg", 200, 60),
  Newegg: logo("newegg.png", 406, 200),
  "Philips Hue US": logo("philips-hue.jpg", 128, 128, true),
  QVC: logo("qvc.png", 128, 128, true),
  Ring: logo("ring.png", 32, 32, true),
  Staples: logo("staples.svg", 200, 60),
  Target: logo("target.png", 600, 184),
  Walmart: logo("walmart.png", 600, 141),
  Wayfair: logo("wayfair.png", 128, 128, true),
  Zoro: logo("zoro.png", 128, 128, true),
};
