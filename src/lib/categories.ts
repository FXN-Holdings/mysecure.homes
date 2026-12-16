import { getChildCategories } from "@/config/productCategories";

/** A category's slug and those of all the categories below it. */
export function descendantSlugs(rootSlug: string): string[] {
  return [rootSlug, ...getChildCategories(rootSlug).flatMap((c) => descendantSlugs(c.slug))];
}

/** Products per page on /categories/<slug>; the redirect for old page addresses uses it too. */
export const CATEGORY_PAGE_SIZE = 20;
