import type { CollectionEntry } from "astro:content";
import {
  categories,
  categoryDescriptions,
  categorySeo,
  categorySlugs,
  type Category,
} from "@/config/categories";
import { authorProfiles } from "@/config/authors";
import coverFocus from "@/data/cover-focus.json";
import cardLockups from "@/data/card-lockups.json";

export type Post = CollectionEntry<"posts">;
export { categories, categoryDescriptions, categorySeo, type Category };

export interface AuthorArchive {
  name: string;
  slug: string;
  role: string;
  description: string;
  avatarUrl?: string;
  posts: Post[];
}

export const categoryAccent: Record<Category, string> = {
  "Doorbell Cameras": "text-primary",
  "Smart Locks & Entry": "text-primary",
  "Home Automation": "text-primary",
  "Smart Home Technology": "text-primary",
  "Home Security Systems": "text-primary",
  "Indoor Security": "text-primary",
  "DIY Home Security Tips": "text-primary",
  "Biometric Locks": "text-primary",
  "Security System Installation": "text-primary",
  "IP Cameras": "text-primary",
  "Smart Locks": "text-primary",
  "Alarm Systems": "text-primary",
  "Outdoor Security": "text-primary",
  "Security Lighting": "text-primary",
  "Smart Motion Sensors": "text-primary",
  "Smart Surveillance Cameras": "text-primary",
};

/**
 * Colour family per category, shared with the post covers: an OKLCH hue and
 * chroma that tinted UI (topic pills) derives its lighter and darker tones
 * from. Sub-categories borrow their parent topic's family.
 */
export const categoryTone: Record<Category, { hue: number; chroma: number }> = {
  "Home Security Systems": { hue: 262, chroma: 0.13 },
  "Alarm Systems": { hue: 262, chroma: 0.13 },
  "Security System Installation": { hue: 262, chroma: 0.13 },
  "Indoor Security": { hue: 38, chroma: 0.15 },
  "IP Cameras": { hue: 38, chroma: 0.15 },
  "Outdoor Security": { hue: 152, chroma: 0.13 },
  "Security Lighting": { hue: 152, chroma: 0.13 },
  "Smart Motion Sensors": { hue: 152, chroma: 0.13 },
  "Smart Surveillance Cameras": { hue: 152, chroma: 0.13 },
  "Doorbell Cameras": { hue: 72, chroma: 0.15 },
  "Smart Locks & Entry": { hue: 200, chroma: 0.1 },
  "Smart Locks": { hue: 200, chroma: 0.1 },
  "Biometric Locks": { hue: 200, chroma: 0.1 },
  "Home Automation": { hue: 300, chroma: 0.13 },
  "Smart Home Technology": { hue: 345, chroma: 0.15 },
  "DIY Home Security Tips": { hue: 250, chroma: 0.04 },
};

/** Small stroke icons (24px grid) for the topic pills and category chips. */
const categoryIconPaths = {
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  house: "M3 10.5 12 3l9 7.5M5 9v11h14V9M10 20v-6h4v6",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  bell: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",
  zap: "M13 2 3 14h9l-1 8 10-12h-9l1-8z",
  chip: "M7 7h10v10H7zM10 10h4v4h-4zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3",
  wrench: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z",
  camera: "M3 7h12v10H3zM15 10l6-3v10l-6-3",
  bulb: "M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z",
  motion: "M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7.8 7.8a6 6 0 0 0 0 8.4M16.2 16.2a6 6 0 0 0 0-8.4",
};

const categoryIcon: Record<Category, keyof typeof categoryIconPaths> = {
  "Home Security Systems": "shield",
  "Alarm Systems": "bell",
  "Security System Installation": "wrench",
  "Indoor Security": "house",
  "IP Cameras": "camera",
  "Outdoor Security": "sun",
  "Security Lighting": "bulb",
  "Smart Motion Sensors": "motion",
  "Smart Surveillance Cameras": "camera",
  "Doorbell Cameras": "bell",
  "Smart Locks & Entry": "lock",
  "Smart Locks": "lock",
  "Biometric Locks": "lock",
  "Home Automation": "zap",
  "Smart Home Technology": "chip",
  "DIY Home Security Tips": "wrench",
};

/** SVG path data for a category's icon. */
export const categoryIconPath = (category: Category) => categoryIconPaths[categoryIcon[category]];

export const categorySlug = (category: Category) => categorySlugs[category];

export const categoryFromSlug = (slug: string): Category | undefined =>
  categories.find((category) => categorySlugs[category] === slug);

export const tagSlug = (tag: string) =>
  tag
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

export const authorSlug = (name: string) => tagSlug(name);

export const authorHref = (name: string) => `/authors/${authorSlug(name)}/`;

export const postSlug = (post: Post) => post.id.replace(/\/index$/, "");

export const postHref = (post: Post) => `/articles/${postSlug(post)}/`;

const readingWordsPerMinute = 225;

export const getReadMinutes = (post: Post) => {
  const body = post.body ?? "";
  const text = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/<[^>]+>/g, " ");
  const words = text.match(/[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu)?.length ?? 0;

  return Math.max(1, Math.ceil(words / readingWordsPerMinute));
};

/**
 * The article's own section headings, for a short "In this guide" list. Reads h2s from raw HTML
 * posts and "## " lines from Markdown ones, and leaves out the closing reference sections.
 */
export const getGuideHeadings = (post: Post, max = 4): string[] => {
  const body = post.body ?? "";
  const found = [
    ...[...body.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => m[1]),
    ...[...body.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1]),
  ];
  return found
    .map((h) =>
      h
        .replace(/<[^>]+>/g, "")
        .replace(/\[([^\]]*)]\([^)]*\)/g, "$1")
        .replace(/[*_`]/g, "")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&#39;|&rsquo;/g, "’")
        .replace(/\s+/g, " ")
        .replace(/^[-–]\s+/, "")
        .trim(),
    )
    .filter((h) => h && !/^(frequently asked|faqs?\b|useful resources|sources|further reading|related|references|conclusion|final thoughts)/i.test(h))
    .slice(0, max);
};

/**
 * Inline style that frames a heading cover's products in a small crop (thumbnails, cards): the
 * products fill about `fill` of the frame and sit in its centre, instead of the right-anchored
 * crop that leaves them small beside empty gradient. The product box per cover comes from
 * scripts/cover-focus.mjs. Returns undefined for covers without one; those keep object-fit.
 * `centerY` places the products' centre higher (below 0.5) to leave room for text at the bottom.
 */
export const coverFrameStyle = (
  post: Post,
  frameAspect: number,
  fill = 0.7,
  centerY = 0.5,
): string | undefined => {
  const box = (coverFocus as Record<string, { x0: number; x1: number; y0: number; y1: number; ratio: number }>)[
    postSlug(post)
  ];
  if (!post.data.cover.heading || !box) return undefined;
  const { x0, x1, y0, y1, ratio } = box;
  // Everything in fractions of the cover: widths of its width, heights of its height.
  const maxW = Math.min(1, frameAspect / ratio);
  const visW = Math.min(maxW, Math.max((x1 - x0) / fill, ((y1 - y0) / ratio) * (frameAspect / fill)));
  const visH = (visW / frameAspect) * ratio;
  const clamp = (v: number, hi: number) => Math.min(Math.max(v, 0), hi);
  const left = clamp((x0 + x1) / 2 - visW / 2, 1 - visW);
  const top = clamp((y0 + y1) / 2 - visH * centerY, 1 - visH);
  const pct = (n: number) => `${Math.round(n * 10000) / 100}%`;
  return `--frame-w:${pct(1 / visW)};--frame-x:${pct(-left / visW)};--frame-y:${pct(-top / visH)}`;
};

export const byNewest = (a: Post, b: Post) => b.data.date.getTime() - a.data.date.getTime();

export const visiblePosts = (posts: Post[]) =>
  posts.filter((post) => !post.data.draft).sort(byNewest);

export const excludePosts = (posts: Post[], excluded: Post[]) => {
  const excludedIds = new Set(excluded.map((post) => post.id));
  return posts.filter((post) => !excludedIds.has(post.id));
};

export const getByCategory = (posts: Post[], category: Category, limit?: number) => {
  const list = visiblePosts(posts).filter((post) => post.data.category === category);
  return typeof limit === "number" ? list.slice(0, limit) : list;
};

export const getTrending = (posts: Post[], limit = 5) => {
  const visible = visiblePosts(posts);
  const trending = visible.filter((post) => post.data.trending);
  return [...trending, ...visible.filter((post) => !post.data.trending)].slice(0, limit);
};

export const getRelated = (posts: Post[], current: Post, limit = 3) =>
  visiblePosts(posts)
    .filter((post) => post.id !== current.id)
    .sort((a, b) => {
      const categoryScore =
        Number(b.data.category === current.data.category) -
        Number(a.data.category === current.data.category);
      return categoryScore || byNewest(a, b);
    })
    .slice(0, limit);

export const getAllTags = (posts: Post[]) =>
  Array.from(new Set(visiblePosts(posts).flatMap((post) => post.data.tags))).sort((a, b) =>
    a.localeCompare(b),
  );

export const getAuthors = (posts: Post[]): AuthorArchive[] => {
  const grouped = new Map<string, AuthorArchive>();

  visiblePosts(posts).forEach((post) => {
    const name = post.data.author.name;
    const slug = authorSlug(name);
    const profile = authorProfiles[slug];

    if (!grouped.has(slug)) {
      grouped.set(slug, {
        name,
        slug,
        role: post.data.author.role,
        description:
          profile?.description ??
          `${name} writes for ${post.data.author.role.toLowerCase()}, covering the signals and decisions shaping technology markets.`,
        avatarUrl: profile?.avatarUrl,
        posts: [],
      });
    }

    grouped.get(slug)?.posts.push(post);
  });

  return Array.from(grouped.values()).sort((a, b) => a.name.localeCompare(b.name));
};

export const getAuthorBySlug = (posts: Post[], slug: string) =>
  getAuthors(posts).find((author) => author.slug === slug);

export const formatDate = (date: Date, style: "short" | "long" = "short") =>
  new Intl.DateTimeFormat("en-US", {
    month: style === "short" ? "short" : "long",
    day: "numeric",
    year: "numeric",
  }).format(date);

// Magazine-cover lockup for a heading cover shown as a right-anchored 3:2 crop: the copy from
// src/data/card-lockups.json, a width that keeps it clear of the products, and the ink tone
// (scripts/cover-focus.mjs). `lockup` is undefined for posts without a heading cover or copy.
export type CardLockup = { lead: string; light: string; bold: string; sub: string };
export function cardLockup(post: Post) {
  const slug = post.id.replace(/\/index$/, "");
  const lockup = post.data.cover.heading ? (cardLockups as Record<string, CardLockup>)[slug] : undefined;
  const focus = (coverFocus as Record<string, { x0: number; tone: string }>)[slug];
  // A 3:2 crop of the 16:9 cover anchored right shows x from 15.6% to 100%.
  const width = focus ? Math.min(46, Math.max(32, ((focus.x0 - 0.156) / 0.844) * 100 - 12)) : 40;
  return { lockup, lockupWidth: width.toFixed(1), tone: focus?.tone ?? "dark" };
}
