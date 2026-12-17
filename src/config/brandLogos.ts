export interface BrandLogo {
  src: string;
  width: number;
  height: number;
}

const logo = (file: string, width: number, height: number): BrandLogo => ({
  // public/brand-logos, served from Cloudflare R2 (scripts/r2/).
  src: `https://media.mysecure.homes/brand-logos/${file}`,
  width,
  height,
});

/**
 * Brand wordmarks, by brand slug: the logo from each brand's own site header (not its favicon),
 * recoloured dark where the site shows it white on a dark header.
 */
export const brandLogos: Record<string, BrandLogo | undefined> = {
  amazon: logo("amazon.svg", 603, 182),
  aqara: logo("aqara.svg", 80, 23),
  blink: logo("blink.png", 400, 148),
  dreo: logo("dreo.png", 433, 160),
  ecobee: logo("ecobee.svg", 122, 24),
  eufy: logo("eufy.svg", 143, 25),
  "ghome-smart": logo("ghome-smart.png", 531, 174),
  govee: logo("govee.svg", 90, 24),
  "kasa-smart": logo("kasa-smart.png", 527, 160),
  levoit: logo("levoit.png", 218, 90),
  midea: logo("midea.png", 234, 96),
  "philips-hue": logo("philips-hue.svg", 78, 78),
  ring: logo("ring.svg", 1000, 640),
  sonoff: logo("sonoff.png", 233, 70),
  tapo: logo("tapo.svg", 90, 36),
  wyze: logo("wyze.svg", 96, 21),
  "x-sense": logo("x-sense.svg", 852, 115),
};

/**
 * Inline size for a logo, in rem. Height follows 1/sqrt(aspect) so wide wordmarks and square marks
 * carry about the same visual weight; `base` is the height a square mark gets.
 */
export const logoSize = (logo: BrandLogo, base = 2.4, min = 1.1) => {
  const ratio = logo.width / logo.height;
  const h = Math.min(base, Math.max(min, base / Math.sqrt(ratio)));
  return `height:${h.toFixed(2)}rem;width:${(h * ratio).toFixed(2)}rem`;
};
