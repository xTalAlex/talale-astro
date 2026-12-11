import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
// import { rssSchema } from "@astrojs/rss";

const projectCollection = defineCollection({
  // schema: rssSchema.extend({
  //   gallery: z.array(z.string()).optional()
  // }),
  loader: glob({
    pattern: "**/[^_]*.{md,mdx}",
    base: "./src/content/projects",
  }),
  schema: z.object({
    thumb: z.string(),
    title: z.string(),
    pubDate: z.date(),
    description: z.string(),
    link: z.url(),
    gallery: z.array(z.string()).optional(),
    portfolio: z.boolean().optional(),
    featured: z.boolean().optional(),
  }),
});

const postCollection = defineCollection({
  loader: glob({
    pattern: "**/[^_]*.md",
    base: "./src/content/posts",
  }),
  schema: z.object({
    title: z.string(),
    pubDate: z.coerce.date(),
    excerpt: z.string().optional(),
    cover: z.string(),
    coverAlt: z.string().optional(),
    draft: z.boolean().optional().default(false),
  }),
});

export const collections = {
  projects: projectCollection,
  posts: postCollection,
};
