import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import SurprisePage from "@src/pages/surprise.astro";
import { initSurprise } from "@src/scripts/surprise";

import { cleanupAfterEach, renderAstroComponentToBody } from "./helpers";

cleanupAfterEach();

const fireworksMocks = vi.hoisted(() => ({
  createScene: vi.fn(),
  resizeScene: vi.fn(),
  burst: vi.fn(),
  updateScene: vi.fn(),
}));

vi.mock("@src/data/posts", () => ({ posts: [] }));
vi.mock("@src/lib/surprise/fireworks", () => fireworksMocks);

describe("surprise page", () => {
  const scene = { id: "scene" };
  let surpriseInstance: { destroy(): void } | undefined;

  beforeEach(async () => {
    fireworksMocks.createScene.mockReturnValue(scene);
    await renderAstroComponentToBody(SurprisePage);
    window.history.replaceState({}, "", "/surprise");
  });

  afterEach(() => {
    surpriseInstance?.destroy();
    surpriseInstance = undefined;
  });

  it("shows the name from the query string", () => {
    window.history.replaceState({}, "", "/surprise?name=Ada");

    surpriseInstance = initSurprise();

    const nameElement = document.getElementById("name") as HTMLElement;
    expect(nameElement.textContent).toBe("Ada");
    expect(nameElement.dataset.visible).toBe("true");
  });

  it("creates the scene and bursts fireworks on click", () => {
    const ctx = {};
    const canvas = document.getElementById("birthday") as HTMLCanvasElement;
    Object.defineProperty(canvas, "clientWidth", { value: 320 });
    Object.defineProperty(canvas, "clientHeight", { value: 200 });
    Object.defineProperty(canvas, "getContext", {
      value: vi.fn(() => ctx),
    });

    surpriseInstance = initSurprise();

    expect(fireworksMocks.createScene).toHaveBeenCalledWith(
      canvas,
      ctx,
      320,
      200,
    );

    document.dispatchEvent(
      new MouseEvent("click", { clientX: 110, clientY: 70, bubbles: true }),
    );
    expect(fireworksMocks.burst).toHaveBeenCalledWith(
      scene,
      expect.any(Number),
      expect.any(Number),
    );
  });

  it("does nothing when the canvas is unavailable", () => {
    document.body.innerHTML = "<div>No canvas</div>";

    expect(() => {
      surpriseInstance = initSurprise();
    }).not.toThrow();
    expect(fireworksMocks.createScene).not.toHaveBeenCalled();
  });
});
