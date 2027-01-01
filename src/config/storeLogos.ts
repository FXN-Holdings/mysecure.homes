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

/** Store logos for the product page, by retailer name: copies of the logos kept with each retailer in Strapi. A store without one shows only its name. */
export const storeLogos: Record<string, StoreLogo | undefined> = {
  "Abt Electronics & Appliances": logo("abt.jpg", 128, 128),
  "Ace Hardware": logo("ace-hardware.svg", 309, 190),
  Adorama: logo("adorama.png", 320, 52),
  Amazon: logo("amazon.svg", 603, 182),
  Aqara: logo("aqara.png", 320, 47),
  Arlo: logo("arlo.png", 320, 93),
  "B&H Photo-Video-Audio": logo("bh-photo.svg", 128, 128),
  "Best Buy": logo("best-buy.png", 342, 200),
  "BJ's Wholesale Club": logo("bjs.png", 50, 50),
  Crutchfield: logo("crutchfield.png", 128, 128, true),
  Dell: logo("dell.png", 320, 93),
  DREO: logo("dreo.png", 179, 60),
  eBay: logo("ebay.svg", 117, 48),
  ecobee: logo("ecobee.svg", 122, 24),
  "eufy Official Store": logo("eufy.png", 128, 128, true),
  Geeni: logo("geeni.png", 320, 125),
  "Home Depot": logo("home-depot.png", 32, 32),
  "Kohl's": logo("kohls.png", 320, 49),
  Lenovo: logo("lenovo.png", 300, 100),
  Levoit: logo("levoit.png", 320, 103),
  "Lowe's": logo("lowes.svg", 128, 60),
  "Macy's": logo("macys.svg", 200, 60),
  Menards: logo("menards.png", 320, 64),
  Meross: logo("meross.png", 320, 58),
  "Micro Center": logo("micro-center.png", 320, 70),
  Newegg: logo("newegg.png", 406, 200),
  NFM: logo("nfm.png", 128, 123),
  "Office Depot": logo("office-depot.png", 320, 69),
  "Philips Hue US": logo("philips-hue.jpg", 128, 128, true),
  Quill: logo("quill.png", 320, 142),
  QVC: logo("qvc.png", 128, 128, true),
  Reolink: logo("reolink.svg", 1016, 213),
  Ring: logo("ring.png", 32, 32, true),
  Sensi: logo("sensi.png", 320, 76),
  Staples: logo("staples.svg", 200, 60),
  Target: logo("target.png", 600, 184),
  "TP-Link Tapo": logo("tapo.png", 103, 22),
  "Tractor Supply": logo("tractor-supply.svg", 149, 40),
  VIVOSUN: logo("vivosun.svg", 412, 60),
  Walmart: logo("walmart.png", 600, 141),
  Wayfair: logo("wayfair.png", 128, 128, true),
  Wyze: logo("wyze.png", 320, 71),
  Zoro: logo("zoro.png", 128, 128, true),
};
