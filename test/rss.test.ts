import { describe, expect, it, vi } from "vitest";

import Config from "@src/config/general.json";

const { getCollectionMock } = vi.hoisted(() => ({
  getCollectionMock: vi.fn(),
}));

vi.mock("astro:content", () => ({
  getCollection: getCollectionMock,
}));

vi.mock("@src/data/posts", () => ({
  posts: [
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
  ],
}));

const projects = [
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

const parseXml = (xml: string) => {
  const document = new DOMParser().parseFromString(xml, "application/xml");
  const parserErrors = document.getElementsByTagName("parsererror");
  return { document, parserErrors };
};

const text = (element: Element | null | undefined) =>
  element?.textContent?.trim() ?? "";

const { GET } = await import("@src/pages/rss.xml.js");

describe("rss feed", () => {
  it("generates a valid feed with projects and posts sorted by date", async () => {
    getCollectionMock.mockResolvedValue(projects);

    const response = await GET({ site: Config.url });
    const xml = await response.text();
    const { document, parserErrors } = parseXml(xml);

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("xml");
    expect(parserErrors).toHaveLength(0);
    expect(xml).toContain(
      '<?xml-stylesheet href="/rss/pretty-feed-v3.xsl" type="text/xsl"?>',
    );

    const rssElement = document.documentElement;
    expect(rssElement.tagName).toBe("rss");
    expect(rssElement.getAttribute("version")).toBe("2.0");

    const channel = document.getElementsByTagName("channel")[0];
    expect(text(channel.getElementsByTagName("title")[0])).toBe(Config.title);
    expect(text(channel.getElementsByTagName("description")[0])).toBe(
      Config.motto,
    );
    expect(text(channel.getElementsByTagName("link")[0])).toBe(
      `${Config.url}/`,
    );
    expect(text(channel.getElementsByTagName("language")[0])).toBe("it");

    const items = Array.from(document.getElementsByTagName("item"));
    expect(
      items.map((item) => text(item.getElementsByTagName("title")[0])),
    ).toEqual(["Recent post", "Example project", "Old post"]);

    const recentPost = items[0];
    expect(text(recentPost.getElementsByTagName("link")[0])).toBe(
      `${Config.url}/blog/recent-post/`,
    );
    expect(text(recentPost.getElementsByTagName("description")[0])).toBe(
      "First line Second line",
    );
    expect(text(recentPost.getElementsByTagName("content:encoded")[0])).toBe(
      "<p>Content of the recent post</p>",
    );

    const project = items[1];
    expect(text(project.getElementsByTagName("link")[0])).toBe(
      "https://project.example/",
    );
    expect(text(project.getElementsByTagName("description")[0])).toBe(
      "Project description",
    );

    const oldPost = items[2];
    expect(text(oldPost.getElementsByTagName("description")[0])).toBe(
      "Important summary",
    );
    expect(text(oldPost.getElementsByTagName("pubDate")[0])).toBe(
      "Mon, 01 Dec 2025 08:30:00 GMT",
    );
  });
});
