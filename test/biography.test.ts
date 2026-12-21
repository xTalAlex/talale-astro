import { describe, expect, it, vi } from "vitest";

import { cleanupAfterEach, renderAstroComponentToBody } from "./helpers";

vi.mock("@src/config/general.json", () => ({
  default: { biography: "Hello **world**" },
}));

const { default: Biography } = await import("@src/components/Biography.astro");

cleanupAfterEach();

describe("biography", () => {
  it("renders markdown biography content as HTML", async () => {
    await renderAstroComponentToBody(Biography);

    const strong = document.querySelector("strong");

    expect(strong?.textContent).toBe("world");
    expect(document.body.textContent).toContain("Hello");
    expect(document.body.textContent).not.toContain("**world**");
  });
});
