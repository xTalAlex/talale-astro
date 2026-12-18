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

export function createBoard(): Board {
  const bombs: number[] = [];
  const table: Array<number | string> = new Array(BOARD_SIZE * BOARD_SIZE).fill(
    0,
  );

  while (bombs.length < BOMB_COUNT) {
    var id = Math.floor(Math.random() * (BOARD_SIZE * BOARD_SIZE));
    if (bombs.indexOf(id) === -1) {
      bombs.push(id);
      table[id] = "X";
    }
  }

  bombs.forEach((id) => {
    var adjacent = adjacentCells(
      getCoordinates(id).col,
      getCoordinates(id).row,
      BOARD_SIZE,
    );
    adjacent.forEach((cell) => {
      const idx = cell.col * BOARD_SIZE + cell.row;
      if (table[idx] !== "X") {
        table[idx] = (table[idx] as number) + 1;
      }
    });
  });

  return { bombs, table };
}
