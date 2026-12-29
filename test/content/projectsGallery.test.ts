// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import ProjectsGallery from "@src/components/partials/home/ProjectsGallery.astro";

import { renderAstroComponentToBody } from "../support/renderAstro";

import { projects } from "./fixtures/projects";
import { getCollectionMock } from "./mocks/astroContent";

vi.mock(
  "astro:content",
  async () => (await import("./mocks/astroContent")).astroContentModule,
);

describe("projects gallery", () => {
  it("renders the portfolio projects sorted, filtered and capped at nine", async () => {
    getCollectionMock.mockResolvedValue(projects);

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
