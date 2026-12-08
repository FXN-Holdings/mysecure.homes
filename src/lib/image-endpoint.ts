/**
 * Resizes article covers for the header menu on server-rendered pages (every other image is made at build time).
 * Astro's own endpoint accepts any size and keeps nothing, so strangers could keep the server busy with it.
 * This one makes only the sizes the menu uses, and each of them once.
 */
import type { APIRoute } from "astro";
import { GET as resize } from "astro/assets/endpoint/node";

const WIDTHS = ["240", "320", "480", "640"];
const made = new Map<string, Promise<{ status: number; type: string; body: ArrayBuffer }>>();

export const prerender = false;

export const GET: APIRoute = async (context) => {
  const query = new URL(context.request.url).searchParams;
  const href = query.get("href") ?? "";
  if (!/^\/_astro\/cover\.[\w-]+\.(jpe?g|png)$/.test(href)) return new Response("Not found", { status: 404 });
  // The full-size fallback in the <img> tag gets the largest menu size.
  const width = WIDTHS.includes(query.get("w") ?? "") ? query.get("w")! : "640";
  const key = `${href}|${width}`;
  if (!made.has(key)) {
    const request = new Request(new URL(`/_image?${new URLSearchParams({ href, w: width, f: "webp" })}`, context.request.url));
    made.set(
      key,
      Promise.resolve(resize({ ...context, request, logger: context.logger } as typeof context)).then(async (r) => ({
        status: r.status,
        type: r.headers.get("content-type") ?? "text/plain",
        body: await r.arrayBuffer(),
      })),
    );
  }
  const { status, type, body } = await made.get(key)!;
  if (status !== 200) {
    made.delete(key);
    return new Response("Not found", { status: 404 });
  }
  return new Response(body, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" } });
};
