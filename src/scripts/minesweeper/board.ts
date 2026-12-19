import { adjacentCells } from "@src/lib/utils";

export const BOARD_SIZE = 10;
export const BOMB_COUNT = 15;

export type Board = {
  bombs: number[];
  table: Array<number | string>;
};

export const getCoordinates = (id: number) => {
  return {
    col: Math.floor(id / BOARD_SIZE),
    row: id % BOARD_SIZE,
  };
};

export function createBoardFromBombs(bombs: number[]): Board {
  const table: Array<number | string> = new Array(BOARD_SIZE * BOARD_SIZE).fill(
    0,
  );

  for (const id of bombs) {
    table[id] = "X";
  }

  for (const id of bombs) {
    const { col, row } = getCoordinates(id);
    for (const cell of adjacentCells(col, row, BOARD_SIZE)) {
      const idx = cell.col * BOARD_SIZE + cell.row;
      if (table[idx] !== "X") {
        table[idx] = (table[idx] as number) + 1;
      }
    }
  }

  return { bombs: [...bombs], table };
}

export function createBoard(): Board {
  const bombs: number[] = [];

  while (bombs.length < BOMB_COUNT) {
    const id = Math.floor(Math.random() * (BOARD_SIZE * BOARD_SIZE));
    if (!bombs.includes(id)) {
      bombs.push(id);
    }
  }

  return createBoardFromBombs(bombs);
}
