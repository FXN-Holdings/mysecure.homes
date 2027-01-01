import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { categories } from "@/config/categories";

const posts = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/posts" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      excerpt: z.string(),
      category: z.enum(categories),
      date: z.coerce.date(),
      author: z.object({
        name: z.string(),
        role: z.string(),
      }),
      tags: z.array(z.string()).default([]),
      cover: z.object({
        src: image(),
        alt: z.string(),
        creditName: z.string(),
        creditUrl: z.url(),
        // Use the cover as the page heading: category, title and excerpt sit
        // over the image's left column on wider screens, under it on phones.
        heading: z.boolean().default(false),
        // Optional 1200x630 share card (cover plus category and title) used
        // for og:image and twitter:image. Without it the cover is shared.
        social: image().optional(),
      }),
      seo: z
        .object({
          title: z.string(),
          description: z.string(),
          canonical: z.string().url(),
        })
        .optional(),
      trending: z.boolean().default(false),
      draft: z.boolean().default(false),
    }),
});

// Buying advice on the product category pages, one file per category slug. The text before the first ## goes above the
// products, the rest below them. Written here; titles and search descriptions come from the catalog.
const categoryGuides = defineCollection({
  loader: glob({
    pattern: "*.md",
    base: "./src/content/category-guides",
    generateId: ({ entry }) => entry.replace(/\.md$/, ""),
  }),
});

export const collections = { posts, categoryGuides };
