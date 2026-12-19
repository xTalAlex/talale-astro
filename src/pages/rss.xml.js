import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { htmlToText } from "html-to-text";

import Config from "@src/config/general.json";
import { posts } from "@src/data/posts";

export async function GET(context) {
  const projects = await getCollection("projects");

  const projectItems = projects.map((project) => ({
    title: project.data.title,
    link: project.data.link,
    pubDate: project.data.pubDate,
    description: project.data.description,
  }));

  const postItems = posts.map((post) => ({
    title: post.title,
    link: new URL(`/blog/${post.slug}/`, Config.url).href,
    pubDate: new Date(post.date),
    description: htmlToText(post.excerpt, { wordwrap: false })
      .replace(/\s+/g, " ")
      .trim(),
    content: post.content,
  }));

  const items = [...projectItems, ...postItems].sort(
    (a, b) => b.pubDate.getTime() - a.pubDate.getTime(),
  );

  return rss({
    title: Config.title,
    description: Config.motto,
    site: context.site,
    items,
    customData: "<language>it</language>",
    stylesheet: "/rss/pretty-feed-v3.xsl",
  });
}
