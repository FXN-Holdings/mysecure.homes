// How product lists are cut into pages, for the lists themselves, the site map page and the sitemap (astro.config.mjs).

/** Products per page on /all-products, /categories/<slug> and /brands/<slug>. */
export const PAGE_SIZE = 20;

/** A last page with this many products or fewer (two rows) is not worth a page: they join the page before. */
const MAX_LEFTOVER = 8;

/** The number of pages a list of this many products has. */
export function pageCount(total: number): number {
  const pages = Math.ceil(total / PAGE_SIZE);
  const last = total % PAGE_SIZE;
  return pages > 1 && last > 0 && last <= MAX_LEFTOVER ? pages - 1 : pages;
}

/** How many products a page shows at most; the last one also takes the leftover. */
export function pageLimit(page: number, total: number): number {
  return page === pageCount(total) ? PAGE_SIZE + MAX_LEFTOVER : PAGE_SIZE;
}

/** The numbers of page 2 and later. */
export function laterPages(total: number): number[] {
  return Array.from({ length: Math.max(0, pageCount(total) - 1) }, (_, i) => i + 2);
}
