import type { CollectionEntry } from "astro:content";
import {
  categories,
  categoryDescriptions,
  categorySeo,
  categorySlugs,
  type Category,
} from "@/config/categories";
import { authorProfiles } from "@/config/authors";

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
