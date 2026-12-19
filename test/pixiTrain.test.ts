import * as PIXI from "pixi.js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import PixiTrain from "@src/components/PixiTrain.astro";
import { initPixiTrain } from "@src/scripts/pixiTrain";

import {
  createTestContainer,
  mountComponent,
} from "./helpers/renderAstroComponent";

const container = await createTestContainer();

const applications: PIXI.Application[] = [];

describe("pixi train", () => {
  beforeEach(async () => {
    applications.length = 0;
    await mountComponent(container, PixiTrain);
    vi.spyOn(PIXI.Assets, "load").mockResolvedValue({});
    vi.spyOn(PIXI.Application.prototype, "init").mockImplementation(
      async function (this: PIXI.Application, options) {
        Object.assign(this, {
          renderer: {
            canvas: document.createElement("canvas"),
            screen: { width: options?.width, height: options?.height },
          },
          ticker: { add: vi.fn() },
        });
        applications.push(this);
      },
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("replaces the loading spinner with a canvas that draws the scene", async () => {
    const train = document.getElementById("train") as HTMLDivElement;
    Object.defineProperty(train, "clientWidth", { value: 640 });
    Object.defineProperty(train, "clientHeight", { value: 360 });

    expect(train.querySelector(".loading-spinner")).not.toBeNull();

    await initPixiTrain();

    const app = applications[0];
    expect(train.querySelector(".loading-spinner")).toBeNull();
    expect(train.firstElementChild).toBe(app.canvas);
    expect(app.stage.children.length).toBeGreaterThan(0);
  });
});
