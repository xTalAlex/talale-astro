// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import {
  burst,
  createFirework,
  createScene,
  resizeScene,
  updateFirework,
  updateScene,
  type Firework,
  type Scene,
} from "@src/lib/surprise/fireworks";

const createMockContext = () =>
  ({
    fillStyle: "",
    globalCompositeOperation: "source-over",
    fillRect: vi.fn(),
  }) as unknown as CanvasRenderingContext2D & {
    fillRect: ReturnType<typeof vi.fn>;
  };

const createMockCanvas = () =>
  ({
    width: 0,
    height: 0,
  }) as unknown as HTMLCanvasElement;

const createTestScene = (
  canvas = createMockCanvas(),
  ctx = createMockContext(),
): Scene => createScene(canvas, ctx, 800, 600);

describe("fireworks", () => {
  it("creates a firework with offsprings colors", () => {
    const firework = createFirework(0, 0, 10, 10, 120, 40);

    expect(firework.colors).toHaveLength(21);
    expect(firework.colors[0]).toBe("hsl(120,100%,0%)");
    expect(firework.colors[20]).toBe("hsl(120,100%,20%)");
    expect(firework.color).toBeUndefined();
    expect(firework.madeChildren).toBe(false);
  });

  it("creates a leaf firework with a single color", () => {
    const firework = createFirework(0, 0, 10, 10, 120, 0);

    expect(firework.colors).toEqual([]);
    expect(firework.color).toBe("hsl(120,100%,50%)");
  });

  it("resizes the scene and computes spawn bounds", () => {
    const canvas = createMockCanvas();
    const scene = createScene(canvas, createMockContext(), 800, 600);

    expect(canvas.width).toBe(800);
    expect(canvas.height).toBe(600);
    expect(scene.spawnA).toBe(300);
    expect(scene.spawnB).toBe(500);
    expect(scene.spawnC).toBe(60);
    expect(scene.spawnD).toBe(300);

    resizeScene(scene, 1000, 800);
    expect(canvas.width).toBe(1000);
    expect(canvas.height).toBe(800);
    expect(scene.width).toBe(1000);
    expect(scene.height).toBe(800);
  });

  it("bursts 3 to 5 fireworks toward the click position", () => {
    const scene = createTestScene();

    burst(scene, 50, 60);

    expect(scene.fireworks.length).toBeGreaterThanOrEqual(3);
    expect(scene.fireworks.length).toBeLessThanOrEqual(5);
    expect(
      scene.fireworks.every((f) => f.targetX === 50 && f.targetY === 60),
    ).toBe(true);
    expect(scene.fireworks.every((f) => f.y === 600)).toBe(true);
    expect(scene.counter).toBe(-1);
  });

  it("moves a firework toward its target and draws it", () => {
    const ctx = createMockContext();
    const firework = createFirework(0, 0, 10, 10, 120, 0);

    const children = updateFirework(firework, 0.1, ctx);

    expect(children).toEqual([]);
    expect(firework.x).toBeCloseTo(2);
    expect(firework.y).toBeCloseTo(2);
    expect(firework.history).toEqual([{ x: 2, y: 2 }]);
    expect(firework.dead).toBe(false);
    expect(ctx.fillStyle).toBe("hsl(120,100%,50%)");
    expect(ctx.fillRect).toHaveBeenCalledWith(1, 1, 2, 2);
  });

  it("spawns children once when reaching its target", () => {
    const ctx = createMockContext();
    const firework = createFirework(0, 0, 0, 0, 120, 4);

    const children = updateFirework(firework, 0.1, ctx);

    expect(children).toHaveLength(2);
    expect(children[0]).toMatchObject({
      targetX: 4,
      targetY: 0,
      offsprings: 0,
    });
    expect(children[1]).toMatchObject({
      targetX: -4,
      targetY: 0,
      offsprings: 0,
    });
    expect(firework.madeChildren).toBe(true);
    expect(firework.dead).toBe(true);

    expect(updateFirework(firework, 0.1, ctx)).toEqual([]);
  });

  it("spawns a new firework when the scene counter reaches one", () => {
    const scene = createTestScene();

    updateScene(scene, 1);

    expect(scene.fireworks).toHaveLength(1);
    expect(scene.counter).toBe(0);
  });

  it("removes dead fireworks when the scene exceeds 1000 elements", () => {
    const scene = createTestScene();
    const deadFirework: Firework = {
      ...createFirework(0, 0, 0, 0, 0, 0),
      dead: true,
    };
    scene.fireworks = Array.from({ length: 1001 }, () => ({
      ...deadFirework,
      history: [],
    }));

    updateScene(scene, 0.01);

    expect(scene.fireworks).toHaveLength(0);
  });
});
