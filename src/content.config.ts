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
        // Optional headline shown as live text over the cover's left side.
        headline: z.string().optional(),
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

export const collections = { posts };
