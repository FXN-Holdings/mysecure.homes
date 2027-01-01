/**
 * Astro's own image service with shorter addresses for pictures resized on request (the header menu's covers).
 * Our endpoint (image-endpoint.ts) only reads the file and the width, so the height, crop and quality stay out.
 */
import type { LocalImageService } from "astro";
import sharpService from "astro/assets/services/sharp";

const service: LocalImageService = {
  ...(sharpService as LocalImageService),
  getURL(options) {
    const href = typeof options.src === "string" ? options.src : options.src.src;
    return `/_image?${new URLSearchParams({ href, w: String(options.width ?? 640), f: "webp" })}`;
  },
};

export default service;
