// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { rightClick } from "../support/dom";

import { cell, clickCell, SAFE_IDS } from "./fixtures/board";
import {
  destroyMinesweeperTest,
  setupMinesweeperTest,
} from "./fixtures/minesweeper";
vi.mock(
  "canvas-confetti",
  async () => (await import("./mocks/minesweeper")).confettiModule,
);

vi.mock("@src/scripts/minesweeper/board", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@src/scripts/minesweeper/board")>();
  return {
    ...actual,
    createBoard: (await import("./mocks/minesweeper")).createBoardMock,
  };
});

describe("minesweeper markers", () => {
  let env: Awaited<ReturnType<typeof setupMinesweeperTest>>;

  beforeEach(async () => {
    env = await setupMinesweeperTest();
  });

  afterEach(destroyMinesweeperTest);

  it("does not replace revealed cells with markers", () => {
    clickCell(15);
    clickCell(99);

    const hintEvent = rightClick(cell(15));
    expect(hintEvent.defaultPrevented).toBe(true);
    expect(cell(15).textContent).toBe("4");
    expect(cell(15).querySelector("img")).toBeNull();
    expect(cell(15).dataset.state).toBe("revealed");

    rightClick(cell(99));
    expect(cell(99).querySelector("img")).toBeNull();
    expect(cell(99).dataset.state).toBe("revealed");
  });

  it("cycles magnet and unown markers on right click and removes them", () => {
    rightClick(cell(50));
    expect(cell(50).querySelector('img[data-kind="magnet"]')).not.toBeNull();

    const magnet = cell(50).querySelector('img[data-kind="magnet"]')!;
    rightClick(magnet);
    expect(cell(50).querySelector('img[data-kind="unown"]')).not.toBeNull();
    expect(cell(50).querySelector('img[data-kind="magnet"]')).toBeNull();

    const unown = cell(50).querySelector('img[data-kind="unown"]')!;
    const event = rightClick(unown);
    expect(event.defaultPrevented).toBe(true);
    expect(cell(50).children).toHaveLength(0);

    rightClick(cell(50));
    rightClick(cell(50));
    expect(cell(50).querySelector('img[data-kind="unown"]')).not.toBeNull();
    rightClick(cell(50));
    expect(cell(50).children).toHaveLength(0);
  });

  it("wins when the last safe cell was marked and then unmarked", () => {
    const lastSafe = 99;
    rightClick(cell(lastSafe));
    for (const id of SAFE_IDS.filter((id) => id !== lastSafe)) clickCell(id);

    expect(
      cell(lastSafe).querySelector('img[data-kind="magnet"]'),
    ).not.toBeNull();
    expect(env.dataLayerPush).not.toHaveBeenCalledWith({ event: "game_won" });

    rightClick(cell(lastSafe));
    expect(
      cell(lastSafe).querySelector('img[data-kind="unown"]'),
    ).not.toBeNull();
    rightClick(cell(lastSafe));
    expect(cell(lastSafe).children).toHaveLength(0);
    clickCell(lastSafe);

    expect(env.dataLayerPush).toHaveBeenCalledWith({ event: "game_won" });
  });
});
