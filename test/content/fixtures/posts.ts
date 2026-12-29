import Config from "@src/config/general.json";

export const feedPosts = [
  {
    slug: "recent-post",
    title: "Recent post",
    date: "2026-02-10T10:00:00.000Z",
    excerpt: "<p>First line</p><p>Second line</p>",
    content: "<p>Content of the recent post</p>",
    link: `${Config.url}/blog/recent-post/`,
  },
  {
    slug: "old-post",
    title: "Old post",
    date: "2025-12-01T08:30:00.000Z",
    excerpt: "<div>Important <strong>summary</strong></div>",
    content: "<p>Content of the old post</p>",
    link: `${Config.url}/blog/old-post/`,
  },
];

export const rssProjects = [
  {
    id: "project.md",
    data: {
      title: "Example project",
      link: "https://project.example/",
      pubDate: new Date("2026-01-15T12:00:00.000Z"),
      description: "Project description",
    },
  },
];
