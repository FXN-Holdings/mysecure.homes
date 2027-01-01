// The top bar's product menu. Nothing here is typed in by hand: every main category in the catalog becomes a menu entry,
// the busiest first, with its sub-categories, product counts and leading brands. Add a category in Strapi and it shows
// up after the next export and deploy.
import catalog from "../../data/catalog.json";
import { getCategoryTrail, getChildCategories, productCategories, type ProductCategory } from "./productCategories";

interface Row {
  id: number;
  slug: string;
  name: string;
}
const data = catalog as unknown as {
  brands: Row[];
  product_categories: Row[];
  products: { slug: string; brand_id: number | null; category_id: number }[];
};

export interface MenuEntry {
  title: string;
  /** Short enough for the top bar: "Smart Locks and Entry" -> "Smart Locks". */
  label: string;
  slug: string;
  href: string;
  count: number;
  children: MenuEntry[];
  brands: { name: string; href: string; count: number }[];
}

/** The top bar has room for this many categories beside Guides; the rest go under More. */
const ROOM = 6;

const categorySlugs = new Map(data.product_categories.map((c) => [c.id, c.slug]));
const brandRows = new Map(data.brands.map((b) => [b.id, b]));
/** For each product, the slugs of its category and everything above it. */
const trails = data.products.map((p) => ({
  ...p,
  trail: getCategoryTrail(categorySlugs.get(p.category_id) ?? "").map((c) => c.slug),
}));
const rootOfProduct = new Map(trails.map((p) => [p.slug, p.trail[0]]));

const shortLabel = (title: string) =>
  title
    .split(" and ")[0]
    .replace(/^Home (?=\S+ \S)/, "")
    .replace(/ Technology$/, "");

function entry(category: ProductCategory): MenuEntry {
  const inside = trails.filter((p) => p.trail.includes(category.slug));
  const perBrand = new Map<number, number>();
  for (const { brand_id } of inside) if (brand_id) perBrand.set(brand_id, (perBrand.get(brand_id) ?? 0) + 1);
  return {
    title: category.title.replace(/ and /g, " & "),
    label: shortLabel(category.title),
    slug: category.slug,
    href: `/categories/${category.slug}`,
    count: inside.length,
    children: getChildCategories(category.slug)
      .map(entry)
      .sort((a, b) => b.count - a.count),
    brands: [...perBrand]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .flatMap(([id, count]) => {
        const brand = brandRows.get(id);
        return brand ? [{ name: brand.name, href: `/brands/${brand.slug}`, count }] : [];
      }),
  };
}

/** Main categories that have products, the one with most products first. */
export const menu: MenuEntry[] = productCategories
  .filter((c) => c.parentSlug === null)
  .map(entry)
  .filter((c) => c.count > 0)
  .sort((a, b) => b.count - a.count);
export const topBar = menu.slice(0, ROOM);
export const moreMenu = menu.slice(ROOM);

/** The main category a page belongs to, to mark it in the top bar. */
export function currentRoot(pathname: string): string | undefined {
  const [, section, slug = ""] = pathname.split("/");
  if (section === "categories") return getCategoryTrail(slug)[0]?.slug;
  if (section === "products") return rootOfProduct.get(slug);
}
