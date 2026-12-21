import { describe, expect, it, vi } from "vitest";

import { cleanupAfterEach, renderAstroComponentToBody } from "./helpers";

cleanupAfterEach();

const projects = vi.hoisted(() => {
  const makeProject = (
    id: string,
    title: string,
    pubDate: string,
    options: { portfolio?: boolean; featured?: boolean } = {},
  ) => ({
    id,
    data: {
      title,
      description: `Description for ${title}`,
      link: `https://example.com/${id}`,
      pubDate: new Date(pubDate),
      thumb: `/uploads/${id}.png`,
      portfolio: options.portfolio ?? true,
      featured: options.featured ?? false,
    },
  });

  return [
    makeProject("featured-project", "Featured project", "2020-01-01", {
      featured: true,
    }),
    makeProject("newest-project", "Newest project", "2026-05-10"),
    makeProject("second-project", "Second project", "2026-04-10"),
    makeProject("third-project", "Third project", "2026-03-10"),
    makeProject("fourth-project", "Fourth project", "2026-02-10"),
    makeProject("fifth-project", "Fifth project", "2026-01-10"),
    makeProject("sixth-project", "Sixth project", "2025-12-10"),
    makeProject("seventh-project", "Seventh project", "2025-11-10"),
    makeProject("eighth-project", "Eighth project", "2025-10-10"),
    makeProject("ninth-project", "Ninth project", "2025-09-10"),
    makeProject("tenth-project", "Tenth project", "2025-08-10"),
    makeProject("hidden-project", "Hidden project", "2026-06-10", {
      portfolio: false,
    }),
  ];
});

vi.mock("astro:content", () => ({
  getCollection: vi.fn(async () => projects),
}));

const { default: ProjectsGallery } =
  await import("@src/components/partials/home/ProjectsGallery.astro");

describe("projects gallery", () => {
  it("renders the portfolio projects sorted, filtered and capped at nine", async () => {
    await renderAstroComponentToBody(ProjectsGallery);

    const section = document.getElementById("portfolio");
    const cards = Array.from(
      document.querySelectorAll("#portfolio .card-title"),
    ).map((title) => title.textContent?.trim());

    expect(section).not.toBeNull();
    expect(cards).toEqual([
      "Featured project",
      "Newest project",
      "Second project",
      "Third project",
      "Fourth project",
      "Fifth project",
      "Sixth project",
      "Seventh project",
      "Eighth project",
    ]);

    const firstLink = document.querySelector(
      '#portfolio a[href="https://example.com/featured-project"]',
    );
    expect(firstLink).not.toBeNull();
    expect(firstLink?.textContent?.trim()).toBe("Visita");
    expect(document.body.textContent).toContain(
      "Description for Featured project",
    );
    expect(document.body.textContent).not.toContain("Hidden project");
    expect(document.body.textContent).not.toContain("Tenth project");
  });
});
