/**
 * Receives articles from BabyLoveGrowth and saves them in Strapi as drafts of the mysecure.homes channel.
 * A person still publishes each one there; scripts/auto-release.sh then puts it on the website.
 *
 * Settings, from the environment or .env.local (read per request, so a change needs no rebuild or restart):
 *   BLOG_WEBHOOK_SECRET   the secret token shown in BabyLoveGrowth > Settings > Connect your website > Webhook
 *   STRAPI_API_TOKEN      custom Strapi token: find on channel; find and create on article; upload on upload
 *   STRAPI_URL            optional, https://strapi.fxnstudio.com when not given
 */
import { createHash, timingSafeEqual } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEnv } from "node:util";

const DOMAIN = "mysecure.homes";
const MAX_IMAGE = 15_000_000;
const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export interface Settings {
  secret: string;
  token: string;
  url: string;
}
interface Entry {
  documentId: string;
  publishedAt?: string | null;
  channels?: { documentId: string }[];
}
interface Reply {
  status: number;
  body: { success: boolean; error?: string; message?: string };
}

export function webhookSettings(): Settings | null {
  let file: NodeJS.Dict<string> = {};
  try {
    file = parseEnv(readFileSync(resolve(".env.local"), "utf8"));
  } catch {
    // No file: the environment alone decides.
  }
  const read = (key: string) => (process.env[key] || file[key] || "").trim();
  const secret = read("BLOG_WEBHOOK_SECRET");
  const token = read("STRAPI_API_TOKEN");
  if (!secret || !token) return null;
  const url = (read("STRAPI_URL") || "https://strapi.fxnstudio.com").replace(/\/+$/, "");
  return { secret, token, url };
}

export function isAuthorized(headers: Headers, secret: string) {
  const sent =
    headers.get("authorization")?.replace(/^Bearer\s+/i, "") || headers.get("x-api-key") || "";
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return secret.length > 0 && timingSafeEqual(hash(sent), hash(secret));
}

/** The page prints the title itself, and builds its own structured data. */
export function cleanMarkdown(markdown: string) {
  return markdown
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "")
    .trim()
    .replace(/^#\s+[^\n]*(?:\n+|$)/, "")
    .trim();
}

/** Same form as the other articles in the shared Strapi, whose own slugs are unique across every site. */
export function internalSlug(slug: string) {
  const id = createHash("sha256").update(`${DOMAIN}:${slug}`).digest("hex").slice(0, 12);
  return `${`mysecure-homes-en-${slug}`.slice(0, 225)}-${id}`;
}

class StrapiError extends Error {}

// Two deliveries of one article at the same moment (a retry) must not make two drafts.
let queue: Promise<unknown> = Promise.resolve();

export function receiveArticle(
  payload: unknown,
  settings: Settings,
  http: typeof fetch = fetch,
): Promise<Reply> {
  const run = queue.then(() => save(payload, settings, http));
  queue = run.catch(() => {});
  return run;
}

async function save(payload: unknown, settings: Settings, http: typeof fetch): Promise<Reply> {
  const article = (payload && typeof payload === "object" ? payload : {}) as Record<
    string,
    unknown
  >;
  const text = (key: string) => (typeof article[key] === "string" ? article[key].trim() : "");
  const fail = (status: number, error: string): Reply => ({
    status,
    body: { success: false, error },
  });

  const title = text("title");
  const slug = text("slug");
  const body = cleanMarkdown(text("content_markdown"));
  if (!title || !body) return fail(400, "The article needs a title and content_markdown");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 200)
    return fail(400, "The article needs a slug of lowercase letters, numbers and hyphens");

  const strapi = async <T>(path: string, init: RequestInit = {}): Promise<T> => {
    const response = await http(`${settings.url}/api/${path}`, {
      ...init,
      headers: { ...init.headers, Authorization: `Bearer ${settings.token}` },
      redirect: "error",
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok)
      throw new StrapiError(`Strapi answered ${response.status} for ${path.split("?")[0]}`);
    return (await response.json()) as T;
  };
  const query = (values: Record<string, string>) => new URLSearchParams(values).toString();

  try {
    const channels = await strapi<{ data: Entry[] }>(
      `channels?${query({ "filters[domain][$eq]": DOMAIN, "filters[active][$eq]": "true" })}`,
    );
    if (channels.data.length !== 1)
      throw new StrapiError(`Strapi has no single active channel for ${DOMAIN}`);
    const channel = channels.data[0].documentId;

    const find = async (status: "draft" | "published") =>
      (
        await strapi<{ data: Entry[] }>(
          `articles?${query({
            status,
            "filters[channels][domain][$eq]": DOMAIN,
            "filters[$or][0][publicSlug][$eq]": slug,
            "filters[$or][1][slug][$eq]": internalSlug(slug),
            populate: "channels",
          })}`,
        )
      ).data;
    // Once published, the version in Strapi is the one that was approved. Never write over it.
    if ((await find("published")).length)
      return { status: 200, body: { success: true, message: "Already published; left unchanged" } };
    const drafts = await find("draft");
    // A draft is for a person to edit, so sending the article again must not undo that work.
    if (drafts.length)
      return {
        status: 200,
        body: { success: true, message: "Draft is already in Strapi; left unchanged" },
      };

    const description = text("metaDescription");
    const alt = text("heroImageAlt") || title;
    const cover = await uploadCover(text("heroImageUrl"), slug, alt, strapi, http);
    const created = await strapi<{ data: Entry }>("articles?status=draft&populate=channels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        data: {
          title,
          slug: internalSlug(slug),
          publicSlug: slug,
          contentMarkdown: body,
          bodyFormat: "markdown",
          languageCode: "en",
          channels: { set: [channel] },
          publishedDate: new Date().toLocaleDateString("en-CA", { timeZone: "Australia/Perth" }),
          excerpt: description,
          seo: {
            metaTitle: title,
            metaDescription: description,
            keywords: text("keywords"),
          },
          ...(cover && {
            cover: cover.id,
            coverAlt: alt,
            coverUrl: new URL(cover.url, settings.url).href,
          }),
        },
      }),
    });
    if (!created.data?.documentId || created.data.publishedAt)
      throw new StrapiError("Strapi did not confirm the draft");
    console.log(`[blog-webhook] draft saved: ${slug}${cover ? "" : " (no cover)"}`);
    return { status: 200, body: { success: true, message: "Saved as a draft in Strapi" } };
  } catch (error) {
    const reason = error instanceof StrapiError ? error.message : "Strapi could not be reached";
    console.error(`[blog-webhook] ${slug}: ${reason}`);
    return fail(502, reason);
  }
}

/** A draft without a cover is still useful, so an image that cannot be fetched or stored is skipped. */
async function uploadCover(
  address: string,
  slug: string,
  alt: string,
  strapi: <T>(path: string, init?: RequestInit) => Promise<T>,
  http: typeof fetch,
) {
  if (!/^https:\/\//.test(address)) return null;
  try {
    const response = await http(address, { signal: AbortSignal.timeout(20_000) });
    const type = (response.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
    const extension = IMAGE_TYPES[type];
    if (!response.ok || !extension) throw new Error(`HTTP ${response.status} ${type}`);
    if (Number(response.headers.get("content-length")) > MAX_IMAGE) throw new Error("too large");
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength > MAX_IMAGE) throw new Error("too large");
    const form = new FormData();
    const name = `${slug}-cover.${extension}`;
    form.append("files", new Blob([bytes], { type }), name);
    form.append("fileInfo", JSON.stringify({ name, alternativeText: alt }));
    const [file] = await strapi<{ id: number; url: string }[]>("upload", {
      method: "POST",
      body: form,
    });
    return file ?? null;
  } catch (error) {
    console.error(`[blog-webhook] ${slug}: cover skipped (${(error as Error).message})`);
    return null;
  }
}
