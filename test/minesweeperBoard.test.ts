import { describe, expect, it } from "vitest";

import {
  BOARD_SIZE,
  BOMB_COUNT,
  createBoard,
  createBoardFromBombs,
} from "@src/scripts/minesweeper/board";

describe("minesweeper board", () => {
  it("excludes the safe cells from bomb placement", () => {
    const excludedIds = Array.from(
      { length: BOARD_SIZE * BOARD_SIZE - BOMB_COUNT },
      (_, id) => id,
    );
    const board = createBoard(excludedIds);

    expect(board.bombs).toHaveLength(BOMB_COUNT);
    expect(new Set(board.bombs).size).toBe(BOMB_COUNT);
    for (const id of excludedIds) {
      expect(board.table[id]).not.toBe("X");
    }
    for (const id of board.bombs) {
      expect(excludedIds).not.toContain(id);
    }
  });

  it("keeps the first clicked cell safe", () => {
    const firstClickId = 42;

    for (let i = 0; i < 20; i++) {
      const board = createBoard([firstClickId]);
      expect(board.table[firstClickId]).not.toBe("X");
      expect(board.bombs).not.toContain(firstClickId);
    }
  });

  it("throws when there are not enough cells to place all bombs", () => {
    const excludedIds = Array.from(
      { length: BOARD_SIZE * BOARD_SIZE - BOMB_COUNT + 1 },
      (_, id) => id,
    );

    expect(() => createBoard(excludedIds)).toThrow(
      "Not enough cells to place bombs",
    );
  });

  it("counts adjacent bombs in the table", () => {
    const board = createBoardFromBombs([0, 99]);

    expect(board.table[0]).toBe("X");
    expect(board.table[99]).toBe("X");
    expect(board.table[1]).toBe(1);
    expect(board.table[10]).toBe(1);
    expect(board.table[11]).toBe(1);
    expect(board.table[88]).toBe(1);
    expect(board.table[89]).toBe(1);
    expect(board.table[98]).toBe(1);
    expect(board.table[50]).toBe(0);
  });
});
