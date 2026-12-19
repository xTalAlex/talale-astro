import { getCollection } from "astro:content";

import GeneralConfig from "@src/config/general.json";
import type { Post } from "@src/types";

const entries = await getCollection("posts", ({ data }) => !data.draft);

export const localPosts: Post[] = entries
  .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime())
  .map((entry) => {
    const title = entry.data.title;
    const excerpt = entry.data.excerpt?.trim();
    const content = entry.rendered?.html;

    if (!content && entry.body?.trim()) {
      throw new Error(`Unable to render local post "${entry.id}".`);
    }

    return {
      id: entry.id,
      title,
      slug: entry.id,
      link: `${GeneralConfig.url}/blog/${entry.id}/`,
      date: entry.data.pubDate.toISOString(),
      excerpt: excerpt ? `<p>${excerpt}</p>` : "",
      content: content ?? "",
      featuredImage: {
        sourceUrl: entry.data.cover,
        title,
        altText: entry.data.coverAlt || title,
      },
    };
  });
