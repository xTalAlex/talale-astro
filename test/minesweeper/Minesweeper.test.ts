// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { rightClick } from "../support/dom";

import { cell, clickCell, getRefreshButton } from "./fixtures/board";
import {
  destroyMinesweeperTest,
  setupMinesweeperTest,
} from "./fixtures/minesweeper";
import { createBoardMock } from "./mocks/minesweeper";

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

describe("minesweeper", () => {
  beforeEach(async () => {
    await setupMinesweeperTest();
  });

  afterEach(destroyMinesweeperTest);

  it("reveals hints and floods connected empty cells", () => {
    clickCell(15);
    expect(cell(15).textContent).toBe("4");
    expect(cell(15).dataset.value).toBe("3");
    expect(cell(15).dataset.state).toBe("revealed");

    clickCell(99);
    expect(cell(99).dataset.state).toBe("revealed");
    expect(cell(98).dataset.state).toBe("revealed");
    expect(cell(0).dataset.state).toBeUndefined();
  });

  it("does not create the board before the first left click", () => {
    expect(createBoardMock).not.toHaveBeenCalled();

    rightClick(cell(50));
    expect(createBoardMock).not.toHaveBeenCalled();

    getRefreshButton().click();
    expect(createBoardMock).not.toHaveBeenCalled();

    clickCell(15);
    expect(createBoardMock).toHaveBeenCalledTimes(1);
    expect(createBoardMock).toHaveBeenCalledWith([15]);
    expect(cell(15).dataset.state).toBe("revealed");
  });

  it("resets revealed and marked cells and regenerates the board on next click", () => {
    expect(createBoardMock).not.toHaveBeenCalled();

    clickCell(15);
    expect(createBoardMock).toHaveBeenCalledTimes(1);
    rightClick(cell(20));
    expect(cell(15).dataset.state).toBe("revealed");
    expect(cell(20).children).toHaveLength(1);

    getRefreshButton().click();

    expect(createBoardMock).toHaveBeenCalledTimes(1);
    expect(cell(15).textContent).toBe("");
    expect(cell(15).children).toHaveLength(0);
    expect(cell(15).dataset.state).toBeUndefined();
    expect(cell(20).children).toHaveLength(0);

    clickCell(20);
    expect(createBoardMock).toHaveBeenCalledTimes(2);
    expect(createBoardMock).toHaveBeenLastCalledWith([20]);
  });
});
