/**
 * Product photos come from Amazon's image server, which resizes on request: the part between the photo id and ".jpg"
 * names the size. Ask for the size a spot needs, as WebP, instead of sending the original (up to 2000px) everywhere.
 * Any other address (our own files in /products/, the old store's CDN) is returned as it is.
 */
const AMAZON_PHOTO = /^(https:\/\/m\.media-amazon\.com\/images\/I\/[^./]+)(?:\.[^/]*)?\.(?:jpe?g|png)$/i;

/** The photo at most `size` pixels on its longest side. Amazon never enlarges a smaller original. */
export function productImage(url: string, size: number): string {
  const id = AMAZON_PHOTO.exec(url)?.[1];
  return id ? `${id}._SL${size}_FMwebp_.jpg` : url;
}

/** srcset for a photo shown at different widths; undefined when the address cannot be resized. */
export function productSrcset(url: string, sizes: number[]): string | undefined {
  return AMAZON_PHOTO.test(url)
    ? sizes.map((size) => `${productImage(url, size)} ${size}w`).join(", ")
    : undefined;
}
