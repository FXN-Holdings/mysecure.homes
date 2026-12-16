// Old FreshStore addresses for later pages of a category, /categories/<slug>/2: a 301 to ?page=2 here.
// A number past the last page goes to the last page; page 1 goes to the category itself.
import type { APIRoute } from "astro";
import { categoryRedirects, getProductCategory } from "@/config/productCategories";
import { CATEGORY_PAGE_SIZE, descendantSlugs } from "@/lib/categories";
import { db } from "@/lib/db";

export const prerender = false;

export const GET: APIRoute = async ({ params, redirect }) => {
  const { slug = "", page = "" } = params;
  if (!/^[1-9]\d{0,3}$/.test(page)) return new Response(null, { status: 404 });

  // A category folded into its parent: its later pages have no match there, so open the parent.
  if (Object.hasOwn(categoryRedirects, slug)) return redirect(`/categories/${categoryRedirects[slug]}`, 301);
  if (!getProductCategory(slug)) return new Response(null, { status: 404 });

  const slugs = descendantSlugs(slug);
  const row = await db
    .prepare(
      `SELECT COUNT(*) AS n
       FROM products p
       JOIN product_categories c ON c.id = p.category_id
       WHERE c.slug IN (${slugs.map(() => "?").join(",")})`,
    )
    .bind(...slugs)
    .first<{ n: number }>();
  const lastPage = Math.max(1, Math.ceil((row?.n ?? 0) / CATEGORY_PAGE_SIZE));
  const target = Math.min(Number(page), lastPage);
  return redirect(`/categories/${slug}${target > 1 ? `?page=${target}` : ""}`, 301);
};
