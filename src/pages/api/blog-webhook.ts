// BabyLoveGrowth posts finished articles here; they become drafts in Strapi (src/lib/blog-webhook.ts).
import type { APIRoute } from "astro";
import { isAuthorized, receiveArticle, webhookSettings } from "@/lib/blog-webhook";

export const prerender = false;

const MAX_BODY = 5_000_000;
const reply = (status: number, body: object) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export const POST: APIRoute = async ({ request }) => {
  const settings = webhookSettings();
  if (!settings) return reply(503, { success: false, error: "The webhook is not set up yet" });
  if (!isAuthorized(request.headers, settings.secret))
    return reply(401, { success: false, error: "Invalid token" });
  if (Number(request.headers.get("content-length")) > MAX_BODY)
    return reply(413, { success: false, error: "The article is too large" });
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return reply(400, { success: false, error: "The request is not valid JSON" });
  }
  const result = await receiveArticle(payload, settings);
  return reply(result.status, result.body);
};
