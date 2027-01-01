import { getChildCategories } from "@/config/productCategories";

/** A category's slug and those of all the categories below it. */
export function descendantSlugs(rootSlug: string): string[] {
  return [rootSlug, ...getChildCategories(rootSlug).flatMap((c) => descendantSlugs(c.slug))];
}
